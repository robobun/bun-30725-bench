let sink = 0;
for (let iter = 0; iter < 20_000; iter++) {
  const m = new Map<string, number>();
  const s = new Set<number>();
  for (let i = 0; i < 100; i++) { m.set(`k${i}`, i); s.add(i ^ iter); }
  sink += m.size + s.size;
}
console.log(`sink=${sink}`);
