// Aggregates results/*.jsonl into base-vs-PR comparison tables (medians).
import { readdirSync, readFileSync } from "node:fs";
import { SCENARIOS } from "./scenarios";

const dir = process.argv[2] ?? "results";

function median(xs: number[]): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
const fmt = (n: number, digits = 1) => (Number.isFinite(n) ? n.toFixed(digits) : "—");

type Row = Record<string, any>;
const byScenario = new Map<string, { base: Row[]; pr: Row[] }>();

for (const f of readdirSync(dir)) {
  if (!f.endsWith(".jsonl")) continue;
  for (const line of readFileSync(`${dir}/${f}`, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const row: Row = JSON.parse(line);
    const bucket = byScenario.get(row.scenario) ?? { base: [], pr: [] };
    bucket[row.variant as "base" | "pr"].push(row);
    byScenario.set(row.scenario, bucket);
  }
}

function pick(rows: Row[], path: string): number[] {
  return rows.map(r => path.split(".").reduce((o, k) => o?.[k], r)).filter(v => typeof v === "number");
}

function table(header: string, rows: [string, string, string][]) {
  console.log(`### ${header}\n`);
  console.log("| metric | baseline | PR |");
  console.log("|---|---|---|");
  for (const [label, b, p] of rows) console.log(`| ${label} | ${b} | ${p} |`);
  console.log("");
}

const runsPerVariant = byScenario.values().next().value?.base.length ?? 0;
console.log(`\n# bun#30725 benchmark — medians of ${runsPerVariant} run(s) per variant\n`);

const kinds: Record<string, string[]> = { server: [], ws: [], cli: [], oneshot: [] };
for (const name of Object.keys(SCENARIOS)) {
  if (byScenario.has(name)) kinds[SCENARIOS[name].kind].push(name);
}

for (const name of [...kinds.server, ...kinds.ws]) {
  const b = byScenario.get(name)!;
  const isWs = SCENARIOS[name].kind === "ws";
  const pre = isWs ? "burst" : "load";
  const m = (rows: Row[], path: string, d = 2) => fmt(median(pick(rows, path)), d);
  table(name, [
    ...(isWs ? [] : [["RPS before idle", m(b.base, "load_before_idle.rps", 0), m(b.pr, "load_before_idle.rps", 0)] as [string, string, string]]),
    [`RTT p50 before idle (ms)`, m(b.base, `${pre}_before_idle.p50ms`), m(b.pr, `${pre}_before_idle.p50ms`)],
    [`RTT p99 before idle (ms)`, m(b.base, `${pre}_before_idle.p99ms`), m(b.pr, `${pre}_before_idle.p99ms`)],
    ...(isWs ? [] : [["RPS after idle", m(b.base, "load_after_idle.rps", 0), m(b.pr, "load_after_idle.rps", 0)] as [string, string, string]]),
    [`RTT p50 after idle (ms)`, m(b.base, `${pre}_after_idle.p50ms`), m(b.pr, `${pre}_after_idle.p50ms`)],
    [`RTT p99 after idle (ms)`, m(b.base, `${pre}_after_idle.p99ms`), m(b.pr, `${pre}_after_idle.p99ms`)],
    ["CPU during idle (s)", m(b.base, "idle.cpuSecs", 3), m(b.pr, "idle.cpuSecs", 3)],
    ["RSS at idle start (MB)", m(b.base, "idle.rssStartMB", 1), m(b.pr, "idle.rssStartMB", 1)],
    ["RSS at idle end (MB)", m(b.base, "idle.rssEndMB", 1), m(b.pr, "idle.rssEndMB", 1)],
  ]);
}

if (kinds.cli.length) {
  console.log("### long-lived CLI / duty-cycle scenarios\n");
  console.log("| scenario | CPU base (s) | CPU PR (s) | RSS@end base (MB) | RSS@end PR (MB) |");
  console.log("|---|---|---|---|---|");
  for (const name of kinds.cli) {
    const b = byScenario.get(name)!;
    console.log(
      `| ${name} | ${fmt(median(pick(b.base, "totalCpuSecs")), 3)} | ${fmt(median(pick(b.pr, "totalCpuSecs")), 3)} | ` +
      `${fmt(median(pick(b.base, "rssAtEndMB")))} | ${fmt(median(pick(b.pr, "rssAtEndMB")))} |`,
    );
  }
  console.log("");
}

if (kinds.oneshot.length) {
  console.log("### oneshot scenarios (fixed work — parity expected)\n");
  console.log("| scenario | wall base (ms) | wall PR (ms) | cpu base (ms) | cpu PR (ms) | maxRSS base (MB) | maxRSS PR (MB) |");
  console.log("|---|---|---|---|---|---|---|");
  for (const name of kinds.oneshot) {
    const b = byScenario.get(name)!;
    const m = (rows: Row[], p: string, d = 0) => fmt(median(pick(rows, p)), d);
    const cpu = (rows: Row[]) => fmt(median(rows.map(r => (r.userMs ?? 0) + (r.sysMs ?? 0))), 0);
    console.log(
      `| ${name} | ${m(b.base, "wallMs")} | ${m(b.pr, "wallMs")} | ${cpu(b.base)} | ${cpu(b.pr)} | ` +
      `${m(b.base, "maxRSSMB", 1)} | ${m(b.pr, "maxRSSMB", 1)} |`,
    );
  }
  console.log("");
}
