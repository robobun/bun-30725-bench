// Worst case: ~200 MB fully LIVE heap at idle — the idle Full GC marks it all
// for zero reclaim. Measures the cost side of the tradeoff.
import { heapSize, fullGC } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 120);
globalThis.data = [];
for (let i = 0; i < 25000; i++) (globalThis.data as number[][]).push(new Array(1000).fill(i));
fullGC();
await Bun.sleep(idleSecs * 1000);
console.log(`heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
