// Aggregates results/*.jsonl into a base-vs-PR comparison table (medians).
import { readdirSync, readFileSync } from "node:fs";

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

console.log(`\n# bun#30725 benchmark (medians of ${byScenario.values().next().value?.base.length ?? 0} runs)\n`);

for (const scenario of ["hello", "express"]) {
  const b = byScenario.get(scenario);
  if (!b) continue;
  console.log(`## ${scenario}\n`);
  console.log("| metric | baseline | PR |");
  console.log("|---|---|---|");
  const metrics: [string, string, number][] = [
    ["RPS before idle", "load_before_idle.rps", 0],
    ["RTT p50 before idle (ms)", "load_before_idle.p50ms", 2],
    ["RTT p99 before idle (ms)", "load_before_idle.p99ms", 2],
    ["RPS after idle", "load_after_idle.rps", 0],
    ["RTT p50 after idle (ms)", "load_after_idle.p50ms", 2],
    ["RTT p99 after idle (ms)", "load_after_idle.p99ms", 2],
    ["CPU during idle (s)", "idle.cpuSecs", 3],
    ["RSS at idle start (MB)", "idle.rssStartMB", 1],
    ["RSS at idle end (MB)", "idle.rssEndMB", 1],
  ];
  for (const [label, path, d] of metrics) {
    console.log(`| ${label} | ${fmt(median(pick(b.base, path)), d)} | ${fmt(median(pick(b.pr, path)), d)} |`);
  }
  console.log("");
}

for (const scenario of ["cli-burst", "cli-pure"]) {
  const b = byScenario.get(scenario);
  if (!b) continue;
  console.log(`## ${scenario}\n`);
  console.log("| metric | baseline | PR |");
  console.log("|---|---|---|");
  const metrics: [string, string, number][] = [
    ["total CPU (s)", "totalCpuSecs", 3],
    ["RSS at 10 s (MB)", "rssAt10s", 1],
    ["RSS at end (MB)", "rssAtEndMB", 1],
  ];
  for (const [label, path, d] of metrics) {
    console.log(`| ${label} | ${fmt(median(pick(b.base, path)), d)} | ${fmt(median(pick(b.pr, path)), d)} |`);
  }
  const ws = (rows: Row[]) => rows[rows.length - 1]?.workload ?? "";
  console.log(`\nfinal workload line — baseline: \`${ws(b.base)}\` · PR: \`${ws(b.pr)}\`\n`);
}
