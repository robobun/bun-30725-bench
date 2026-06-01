// Runs one scenario (see scenarios.ts) under a given bun binary and emits one
// JSON line with the measurement.
//
//   server  — spawn, load → idle → load; RTT p50/p99 per phase, CPU during
//             idle, RSS at idle start/end (1 Hz /proc sampling).
//   ws      — spawn, open N WebSocket connections, message burst → idle with
//             connections held open → burst; message RTT + idle CPU/RSS.
//   cli     — spawn with the idle window as argv; 1 Hz CPU/RSS trajectory.
//   oneshot — spawn, wait for exit; wall time + rusage (user/sys CPU, maxRSS).

import { readFileSync } from "node:fs";
import { SCENARIOS } from "./scenarios";

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i], process.argv[i + 1]);
const BIN = args.get("--bin")!;
const VARIANT = args.get("--variant")!;
const NAME = args.get("--scenario")!;
const DEF = SCENARIOS[NAME];
if (!DEF) throw new Error(`unknown scenario ${NAME}`);

const LOAD_SECS = Number(process.env.LOAD_SECS ?? 15);
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 32);
const IDLE_SECS = Number(process.env.IDLE_SECS ?? (DEF.kind === "cli" ? 120 : 75));

const CLK_TCK = 100;

function cpuSecondsOf(pid: number): number {
  const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
  const rest = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return (Number(rest[11]) + Number(rest[12])) / CLK_TCK;
}

function rssMBOf(pid: number): number {
  const status = readFileSync(`/proc/${pid}/status`, "utf8");
  const line = status.split("\n").find(l => l.startsWith("VmRSS:"))!;
  return Number(line.split(/\s+/)[1]) / 1024;
}

interface Sample { t: number; cpu: number; rssMB: number }

async function sampleLoop(pid: number, out: Sample[], stop: { done: boolean }, t0: number) {
  while (!stop.done) {
    try {
      out.push({ t: (Date.now() - t0) / 1000, cpu: cpuSecondsOf(pid), rssMB: rssMBOf(pid) });
    } catch {
      break;
    }
    await Bun.sleep(1000);
  }
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

function cpuBetween(samples: Sample[], t1: number, t2: number): number {
  const inWin = samples.filter(s => s.t >= t1 && s.t <= t2);
  if (inWin.length < 2) return NaN;
  return +(inWin[inWin.length - 1].cpu - inWin[0].cpu).toFixed(3);
}

function rssAt(samples: Sample[], t: number): number {
  if (samples.length === 0) return NaN;
  let best = samples[0];
  for (const s of samples) if (Math.abs(s.t - t) < Math.abs(best.t - t)) best = s;
  return +best.rssMB.toFixed(1);
}

function spawnTarget(script: string, extraArgs: string[] = []) {
  return Bun.spawn({
    cmd: [BIN, script, ...extraArgs],
    env: { ...process.env, NODE_ENV: "production" },
    stdout: "pipe",
    stderr: "inherit",
  });
}

async function firstLine(proc: ReturnType<typeof Bun.spawn>): Promise<string> {
  const reader = proc.stdout.getReader();
  const { value } = await reader.read();
  reader.releaseLock();
  return new TextDecoder().decode(value ?? new Uint8Array()).trim();
}

// ── HTTP load ───────────────────────────────────────────────────────────────

async function loadPhase(url: string, body: string | null | undefined, secs: number) {
  const deadline = Date.now() + secs * 1000;
  const rtts: number[] = [];
  let requests = 0, errors = 0;
  async function worker() {
    while (Date.now() < deadline) {
      const start = performance.now();
      try {
        const res = body == null
          ? await fetch(url)
          : await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body });
        await res.arrayBuffer();
        rtts.push(performance.now() - start);
        requests++;
      } catch {
        errors++;
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  rtts.sort((a, b) => a - b);
  return {
    rps: +(requests / secs).toFixed(0),
    p50ms: +quantile(rtts, 0.5).toFixed(2),
    p99ms: +quantile(rtts, 0.99).toFixed(2),
    errors,
  };
}

async function runServer(script: string, body?: string) {
  const proc = spawnTarget(script);
  const url = await firstLine(proc);
  if (!url.startsWith("http")) {
    proc.kill();
    throw new Error(`server failed to start: ${JSON.stringify(url)}`);
  }
  const t0 = Date.now();
  const samples: Sample[] = [];
  const stop = { done: false };
  const sampler = sampleLoop(proc.pid, samples, stop, t0);

  await loadPhase(url, body, 5); // warmup
  const loadA = await loadPhase(url, body, LOAD_SECS);
  const idleStart = (Date.now() - t0) / 1000;
  await Bun.sleep(IDLE_SECS * 1000);
  const idleEnd = (Date.now() - t0) / 1000;
  const loadB = await loadPhase(url, body, LOAD_SECS);

  stop.done = true;
  proc.kill();
  await sampler;
  await proc.exited;

  return {
    scenario: NAME, variant: VARIANT,
    load_before_idle: loadA,
    load_after_idle: loadB,
    idle: {
      secs: IDLE_SECS,
      cpuSecs: cpuBetween(samples, idleStart + 2, idleEnd - 2),
      rssStartMB: rssAt(samples, idleStart + 2),
      rssEndMB: rssAt(samples, idleEnd - 2),
    },
  };
}

// ── WebSocket load ──────────────────────────────────────────────────────────

async function wsBurst(sockets: WebSocket[], messagesPerSocket: number) {
  const rtts: number[] = [];
  let errors = 0;
  await Promise.all(sockets.map(ws => (async () => {
    for (let m = 0; m < messagesPerSocket; m++) {
      const start = performance.now();
      const reply = new Promise<void>((resolve, reject) => {
        ws.addEventListener("message", () => resolve(), { once: true });
        ws.addEventListener("error", () => reject(new Error("ws error")), { once: true });
      });
      ws.send(`m-${m}-${"p".repeat(256)}`);
      try {
        await reply;
        rtts.push(performance.now() - start);
      } catch {
        errors++;
      }
    }
  })()));
  rtts.sort((a, b) => a - b);
  return {
    messages: rtts.length,
    p50ms: +quantile(rtts, 0.5).toFixed(2),
    p99ms: +quantile(rtts, 0.99).toFixed(2),
    errors,
  };
}

async function runWs(script: string) {
  const proc = spawnTarget(script);
  const url = await firstLine(proc);
  if (!url.startsWith("ws")) {
    proc.kill();
    throw new Error(`ws server failed to start: ${JSON.stringify(url)}`);
  }
  const t0 = Date.now();
  const samples: Sample[] = [];
  const stop = { done: false };
  const sampler = sampleLoop(proc.pid, samples, stop, t0);

  const sockets = await Promise.all(Array.from({ length: CONCURRENCY }, () =>
    new Promise<WebSocket>((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.addEventListener("open", () => resolve(ws), { once: true });
      ws.addEventListener("error", () => reject(new Error("connect failed")), { once: true });
    }),
  ));

  const burstA = await wsBurst(sockets, 500);
  const idleStart = (Date.now() - t0) / 1000;
  await Bun.sleep(IDLE_SECS * 1000); // connections stay open, no traffic
  const idleEnd = (Date.now() - t0) / 1000;
  const burstB = await wsBurst(sockets, 500);

  for (const ws of sockets) ws.close();
  stop.done = true;
  proc.kill();
  await sampler;
  await proc.exited;

  return {
    scenario: NAME, variant: VARIANT,
    burst_before_idle: burstA,
    burst_after_idle: burstB,
    idle: {
      secs: IDLE_SECS,
      cpuSecs: cpuBetween(samples, idleStart + 2, idleEnd - 2),
      rssStartMB: rssAt(samples, idleStart + 2),
      rssEndMB: rssAt(samples, idleEnd - 2),
    },
  };
}

// ── CLI trajectories & oneshots ─────────────────────────────────────────────

async function runCli(script: string) {
  const proc = spawnTarget(script, [String(IDLE_SECS)]);
  const t0 = Date.now();
  const samples: Sample[] = [];
  const stop = { done: false };
  const sampler = sampleLoop(proc.pid, samples, stop, t0);
  const out = await proc.stdout.text();
  stop.done = true;
  await sampler;
  await proc.exited;

  const total = samples.length ? samples[samples.length - 1] : { cpu: NaN, rssMB: NaN };
  return {
    scenario: NAME, variant: VARIANT,
    idleSecs: IDLE_SECS,
    totalCpuSecs: +total.cpu.toFixed(3),
    rssAt10sMB: rssAt(samples, 10),
    rssAtEndMB: +total.rssMB.toFixed(1),
    workload: out.trim(),
  };
}

async function runOneshot(script: string) {
  const start = performance.now();
  const proc = spawnTarget(script);
  const out = await proc.stdout.text();
  const code = await proc.exited;
  const wallMs = performance.now() - start;
  const ru = proc.resourceUsage()!;
  return {
    scenario: NAME, variant: VARIANT,
    wallMs: +wallMs.toFixed(1),
    userMs: Number(ru.cpuTime.user / 1000n),
    sysMs: Number(ru.cpuTime.system / 1000n),
    maxRSSMB: +(Number(ru.maxRSS) / 1024).toFixed(1),
    exit: code,
    workload: out.trim(),
  };
}

let result: unknown;
switch (DEF.kind) {
  case "server": result = await runServer(DEF.script, DEF.body); break;
  case "ws": result = await runWs(DEF.script); break;
  case "cli": result = await runCli(DEF.script); break;
  case "oneshot": result = await runOneshot(DEF.script); break;
}
console.log(JSON.stringify(result));
