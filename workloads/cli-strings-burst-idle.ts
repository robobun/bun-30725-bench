// String-heavy burst (ropes, slices, concats) then idle.
import { heapSize, fullGC } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 120);
let keep: string[] | null = [];
for (let i = 0; i < 200_000; i++) {
  const s = ("x".repeat(64) + i).slice(i % 32) + "|" + i;
  keep.push(s);
}
fullGC();
keep = null;
await Bun.sleep(idleSecs * 1000);
console.log(`heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
