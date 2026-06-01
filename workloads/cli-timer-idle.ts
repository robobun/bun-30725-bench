// A 1 s heartbeat timer that does nothing — "mostly idle" service. The
// callback's tiny allocations test that the stable-tick counter still reaches
// the transition.
const idleSecs = Number(process.argv[2] ?? 120);
let beats = 0;
const t = setInterval(() => { beats++; }, 1000);
await Bun.sleep(idleSecs * 1000);
clearInterval(t);
console.log(`beats=${beats} rssMB=${(process.memoryUsage.rss() / 1048576).toFixed(1)}`);
