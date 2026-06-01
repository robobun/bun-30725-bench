let sink = 0;
for (let iter = 0; iter < 100_000; iter++) {
  const f = new Float64Array(512);
  f[0] = iter; f[511] = iter * 2;
  sink += f[0] + f[511];
}
console.log(`sink=${sink}`);
