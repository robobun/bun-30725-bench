// Allocate ~40 MB, promote it to old gen, release it, then idle. With the
// default 1 s GC tick the fast→slow transition (and on the PR binary, the
// idle Full GC) lands ~30 s in.
import { heapSize, fullGC } from "bun:jsc";

const idleSecs = Number(process.argv[2] ?? 120);

let data: number[][] | null = [];
for (let i = 0; i < 5000; i++) data.push(new Array(1000).fill(i));
fullGC();
fullGC();
data = null;

await Bun.sleep(idleSecs * 1000);
console.log(
  `heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`,
);
