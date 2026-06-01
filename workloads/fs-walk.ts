// Walk node_modules counting files — I/O + string/array churn.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
let files = 0;
function walk(dir: string, depth: number) {
  if (depth > 6) return;
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e);
    try {
      if (statSync(p).isDirectory()) walk(p, depth + 1);
      else files++;
    } catch {}
  }
}
walk("node_modules", 0);
console.log(`files=${files}`);
