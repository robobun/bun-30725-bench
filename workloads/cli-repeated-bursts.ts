// Five cycles of (allocate 40 MB → release → pause). With IDLE_SECS >= 180
// each pause crosses the fast→slow transition, re-arming the idle Full GC
// every cycle; shorter windows still exercise repeated burst/release.
import { heapSize, fullGC } from "bun:jsc";
const idleSecs = Number(process.argv[2] ?? 200);
const perCycle = idleSecs / 5;
for (let cycle = 0; cycle < 5; cycle++) {
  let data: number[][] | null = [];
  for (let i = 0; i < 5000; i++) data.push(new Array(1000).fill(i));
  fullGC();
  data = null;
  await Bun.sleep(perCycle * 1000);
}
console.log(`heapMB=${(heapSize() / 1048576).toFixed(2)} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
