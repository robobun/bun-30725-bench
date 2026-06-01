// Buffer/ArrayBuffer burst (external memory) then idle.
import { heapSize, fullGC } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 120);
let keep: Buffer[] | null = [];
for (let i = 0; i < 2000; i++) keep.push(Buffer.alloc(32 * 1024, i & 0xff));
fullGC();
keep = null;
await Bun.sleep(idleSecs * 1000);
console.log(`heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
