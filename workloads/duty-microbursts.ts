// 100 ms busy / 900 ms pause: never idle long enough for the transition.
// Verifies the change stays inert under frequent small activity.
const idleSecs = Number(process.argv[2] ?? 120);
const cycles = Math.max(1, Math.floor(idleSecs));
let sink = 0;
for (let c = 0; c < cycles; c++) {
  const end = Date.now() + 100;
  while (Date.now() < end) {
    sink += JSON.parse(JSON.stringify({ c, a: [1, 2, 3] })).a.length;
  }
  await Bun.sleep(900);
}
console.log(`sink=${sink > 0} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
