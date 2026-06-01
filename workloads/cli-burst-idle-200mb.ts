// ~200 MB of garbage promoted to old gen, released, then idle.
import { heapSize, fullGC } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 120);
let data: number[][] | null = [];
for (let i = 0; i < 25000; i++) data.push(new Array(1000).fill(i));
fullGC(); fullGC();
data = null;
await Bun.sleep(idleSecs * 1000);
console.log(`heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
