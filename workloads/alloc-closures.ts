let sink = 0;
for (let iter = 0; iter < 200_000; iter++) {
  const fns = [];
  for (let i = 0; i < 16; i++) { const captured = iter + i; fns.push(() => captured * 2); }
  sink += fns[iter % 16]();
}
console.log(`sink=${sink & 0xffff}`);
