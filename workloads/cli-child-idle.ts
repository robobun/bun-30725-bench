// Parent idles while holding a sleeping child process (IPC-free).
const idleSecs = Number(process.argv[2] ?? 120);
const child = Bun.spawn({ cmd: ["sleep", String(idleSecs + 30)] });
await Bun.sleep(idleSecs * 1000);
child.kill();
await child.exited;
console.log(`rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
