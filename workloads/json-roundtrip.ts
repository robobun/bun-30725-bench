const doc = { items: Array.from({ length: 500 }, (_, i) => ({ i, s: "p".repeat(20), nested: { a: i, b: [i, i + 1] } })) };
let sink = 0;
for (let iter = 0; iter < 20_000; iter++) {
  sink += (JSON.parse(JSON.stringify(doc)) as typeof doc).items.length;
}
console.log(`sink=${sink}`);
