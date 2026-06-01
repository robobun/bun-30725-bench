// Spawns the target workload under a given bun binary, samples its CPU (/proc
// utime+stime) and RSS (/proc status VmRSS) at 1 Hz, and for server scenarios
// drives load phases with an in-process fetch loop and collects RTTs.
//
// Emits one JSON line with the full measurement to stdout.

import { readFileSync } from "node:fs";

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i], process.argv[i + 1]);
const BIN = args.get("--bin")!;
const VARIANT = args.get("--variant")!;
const SCENARIO = args.get("--scenario")!;

const LOAD_SECS = Number(process.env.LOAD_SECS ?? 15);
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 32);
const SERVER_IDLE_SECS = Number(process.env.IDLE_SECS ?? 75);
const CLI_IDLE_SECS = Number(process.env.IDLE_SECS ?? 120);

const CLK_TCK = 100; // Linux USER_HZ; getconf CLK_TCK is 100 on every mainstream distro
const PAGE_NOISE = /\s+/;

function cpuSecondsOf(pid: number): number {
  // /proc/<pid>/stat fields 14,15 are utime,stime in clock ticks. comm (field 2)
  // may contain spaces/parens; split after the last ')'.
  const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
  const rest = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return (Number(rest[11]) + Number(rest[12])) / CLK_TCK;
}

function rssMBOf(pid: number): number {
  const status = readFileSync(`/proc/${pid}/status`, "utf8");
  const line = status.split("\n").find(l => l.startsWith("VmRSS:"))!;
  return Number(line.split(PAGE_NOISE)[1]) / 1024;
}

interface Sample { t: number; cpu: number; rssMB: number }

async function sampleLoop(pid: number, out: Sample[], stop: { done: boolean }, t0: number) {
  while (!stop.done) {
    try {
      out.push({ t: (Date.now() - t0) / 1000, cpu: cpuSecondsOf(pid), rssMB: rssMBOf(pid) });
    } catch {
      break; // process exited
    }
    await Bun.sleep(1000);
  }
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  const idx = Math.min(sorted.length - 1, Math.floor(q * sorted.length));
  return sorted[idx];
}

async function loadPhase(url: string, body: string | null, secs: number): Promise<{ rtts: number[]; requests: number; errors: number }> {
  const deadline = Date.now() + secs * 1000;
  const rtts: number[] = [];
  let requests = 0, errors = 0;
  async function worker() {
    while (Date.now() < deadline) {
      const start = performance.now();
      try {
        const res = body === null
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
  return { rtts, requests, errors };
}

function phaseStats(p: { rtts: number[]; requests: number; errors: number }, secs: number) {
  return {
    rps: +(p.requests / secs).toFixed(0),
    p50ms: +quantile(p.rtts, 0.5).toFixed(2),
    p99ms: +quantile(p.rtts, 0.99).toFixed(2),
    errors: p.errors,
  };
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

async function runServer(script: string, body: string | null) {
  const proc = Bun.spawn({
    cmd: [BIN, script],
    env: { ...process.env, NODE_ENV: "production" },
    stdout: "pipe",
    stderr: "inherit",
  });
  // server prints its URL as the first line
  const reader = proc.stdout.getReader();
  const { value } = await reader.read();
  reader.releaseLock();
  const url = new TextDecoder().decode(value ?? new Uint8Array()).trim();
  if (!url.startsWith("http")) {
    proc.kill();
    throw new Error(`server failed to start (expected URL on first stdout line, got ${JSON.stringify(url)})`);
  }

  const t0 = Date.now();
  const samples: Sample[] = [];
  const stop = { done: false };
  const sampler = sampleLoop(proc.pid, samples, stop, t0);

  const warm = await loadPhase(url, body, 5);
  const loadA = await loadPhase(url, body, LOAD_SECS);
  const idleStart = (Date.now() - t0) / 1000;
  await Bun.sleep(SERVER_IDLE_SECS * 1000);
  const idleEnd = (Date.now() - t0) / 1000;
  const loadB = await loadPhase(url, body, LOAD_SECS);

  stop.done = true;
  proc.kill();
  await sampler;
  await proc.exited;

  return {
    scenario: SCENARIO, variant: VARIANT,
    warmRps: phaseStats(warm, 5).rps,
    load_before_idle: phaseStats(loadA, LOAD_SECS),
    load_after_idle: phaseStats(loadB, LOAD_SECS),
    idle: {
      secs: SERVER_IDLE_SECS,
      cpuSecs: cpuBetween(samples, idleStart + 2, idleEnd - 2),
      rssStartMB: rssAt(samples, idleStart + 2),
      rssEndMB: rssAt(samples, idleEnd - 2),
    },
  };
}

async function runCli(script: string, idleSecs: number) {
  const proc = Bun.spawn({
    cmd: [BIN, script, String(idleSecs)],
    env: process.env,
    stdout: "pipe",
    stderr: "inherit",
  });
  const t0 = Date.now();
  const samples: Sample[] = [];
  const stop = { done: false };
  const sampler = sampleLoop(proc.pid, samples, stop, t0);
  const out = await proc.stdout.text();
  stop.done = true;
  await sampler;
  await proc.exited;

  const total = samples.length ? samples[samples.length - 1] : { cpu: NaN, rssMB: NaN, t: 0 };
  return {
    scenario: SCENARIO, variant: VARIANT,
    idleSecs,
    totalCpuSecs: +total.cpu.toFixed(3),
    rssAt10s: rssAt(samples, 10),
    rssAtEndMB: +total.rssMB.toFixed(1),
    workload: out.trim(),
  };
}

let result: unknown;
switch (SCENARIO) {
  case "hello":
    result = await runServer("servers/hello.ts", null);
    break;
  case "express":
    result = await runServer(
      "servers/express-bodies.mjs",
      JSON.stringify({ items: Array.from({ length: 200 }, (_, i) => ({ i, payload: "x".repeat(24) })) }),
    );
    break;
  case "cli-burst":
    result = await runCli("workloads/cli-burst-idle.ts", CLI_IDLE_SECS);
    break;
  case "cli-pure":
    result = await runCli("workloads/cli-pure-idle.ts", CLI_IDLE_SECS);
    break;
  default:
    throw new Error(`unknown scenario ${SCENARIO}`);
}
console.log(JSON.stringify(result));
