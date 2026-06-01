// 1 s busy / 2 s pause cycles for the whole window: a chatty service.
const idleSecs = Number(process.argv[2] ?? 120);
const cycles = Math.max(1, Math.floor(idleSecs / 3));
let sink = 0;
for (let c = 0; c < cycles; c++) {
  const end = Date.now() + 1000;
  while (Date.now() < end) {
    const arr = [];
    for (let i = 0; i < 500; i++) arr.push({ i, s: "y".repeat(8) });
    sink += arr.length;
  }
  await Bun.sleep(2000);
}
console.log(`sink=${sink > 0} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
