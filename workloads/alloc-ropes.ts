// Rope-building then flattening via comparison/slice.
let sink = 0;
for (let iter = 0; iter < 20_000; iter++) {
  let s = "";
  for (let i = 0; i < 64; i++) s += i.toString(36);
  sink += s.slice(8, 16).length;
}
console.log(`sink=${sink}`);
