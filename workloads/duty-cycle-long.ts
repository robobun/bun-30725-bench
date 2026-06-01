// 5 s busy / 35 s pause: each pause crosses the fast→slow transition, so the
// idle Full GC re-arms every cycle. Measures repeated-transition cost.
const idleSecs = Number(process.argv[2] ?? 120);
const cycles = Math.max(1, Math.floor(idleSecs / 40));
let sink = 0;
for (let c = 0; c < cycles; c++) {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    const arr = [];
    for (let i = 0; i < 1000; i++) arr.push({ i, s: "z".repeat(16), n: [i, i + 1] });
    sink += arr.length;
  }
  await Bun.sleep(35_000);
}
console.log(`sink=${sink > 0} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
