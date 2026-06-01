// Fixed object churn. Oneshot: e2e time / CPU / maxRSS must be unchanged.
let sink = 0;
for (let iter = 0; iter < 30_000; iter++) {
  const arr = [];
  for (let i = 0; i < 1000; i++) arr.push({ i, s: "x".repeat(16), n: [i, i + 1] });
  sink += arr.length;
}
console.log(`sink=${sink}`);
