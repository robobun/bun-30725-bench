// Warm the JIT hard, then idle. Age-based CodeBlock jettison only runs during
// GC marking — the idle Full GC is what lets warmed JIT code be released.
import { heapSize } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 120);
function hot(a: number, b: number): number {
  let acc = 0;
  for (let i = 0; i < 100; i++) acc += (a * i) ^ (b + i);
  return acc;
}
let sink = 0;
for (let i = 0; i < 2_000_000; i++) sink += hot(i, sink & 0xff);
await Bun.sleep(idleSecs * 1000);
console.log(`sink=${sink !== 0} heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
