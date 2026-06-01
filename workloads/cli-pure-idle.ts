// Idle with a trivial heap — the floor cost of the GC timer itself.
const idleSecs = Number(process.argv[2] ?? 120);
await Bun.sleep(idleSecs * 1000);
console.log(`rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
