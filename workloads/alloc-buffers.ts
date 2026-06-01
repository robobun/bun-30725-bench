let sink = 0;
for (let iter = 0; iter < 100_000; iter++) {
  const b = Buffer.alloc(4096, iter & 0xff);
  sink += b[100];
}
console.log(`sink=${sink}`);
