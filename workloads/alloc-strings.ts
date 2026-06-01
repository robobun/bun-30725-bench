let sink = 0;
for (let iter = 0; iter < 300_000; iter++) {
  const s = `prefix-${iter}-` + "x".repeat(iter % 64) + iter.toString(16);
  sink += s.length & 3;
}
console.log(`sink=${sink}`);
