let sink = 0;
for (let iter = 0; iter < 50_000; iter++) {
  sink += await Promise.resolve(iter).then(x => x + 1).then(x => x & 3);
}
console.log(`sink=${sink}`);
