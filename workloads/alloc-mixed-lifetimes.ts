// Mix of short-lived garbage and a rolling window of survivors — the classic
// generational workload.
let sink = 0;
const window: object[] = [];
for (let iter = 0; iter < 200_000; iter++) {
  const tmp = { iter, arr: new Array(32).fill(iter) };
  window.push(tmp);
  if (window.length > 5000) window.shift();
  sink += (tmp.arr[0] as number) & 1;
}
console.log(`sink=${sink} window=${window.length}`);
