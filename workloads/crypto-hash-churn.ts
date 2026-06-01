let sink = 0;
for (let iter = 0; iter < 50_000; iter++) {
  const h = new Bun.CryptoHasher("sha256");
  h.update(`payload-${iter}`);
  sink += h.digest()[0];
}
console.log(`sink=${sink & 0xffff}`);
