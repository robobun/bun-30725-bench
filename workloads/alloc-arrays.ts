let sink = 0;
for (let iter = 0; iter < 60_000; iter++) {
  const a = new Array(500).fill(iter);
  const b = a.map(x => x + 1).filter(x => (x & 1) === 0);
  sink += b.length;
}
console.log(`sink=${sink}`);
