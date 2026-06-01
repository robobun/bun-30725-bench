// Spawn 50 trivial children sequentially — process churn.
for (let i = 0; i < 50; i++) {
  const p = Bun.spawn({ cmd: [process.execPath, "-e", "0"], stdout: "ignore", stderr: "ignore" });
  await p.exited;
}
console.log("done");
