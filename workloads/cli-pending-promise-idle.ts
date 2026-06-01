// Idle while blocked on a never-resolving promise + a timeout escape hatch.
const idleSecs = Number(process.argv[2] ?? 120);
const hang = new Promise(() => {});
await Promise.race([hang, Bun.sleep(idleSecs * 1000)]);
console.log(`rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
