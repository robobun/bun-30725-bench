// 1000 pending long timers: common in job queues. Process is idle; the timer
// wheel itself holds native + JS memory.
const idleSecs = Number(process.argv[2] ?? 120);
const timers: Timer[] = [];
for (let i = 0; i < 1000; i++) timers.push(setTimeout(() => {}, (idleSecs + 60) * 1000));
await Bun.sleep(idleSecs * 1000);
for (const t of timers) clearTimeout(t);
console.log(`rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
