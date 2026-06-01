const text = "lorem ipsum dolor sit amet consectetur adipiscing elit ".repeat(20);
let sink = 0;
for (let iter = 0; iter < 100_000; iter++) {
  const re = new RegExp(`(do[lr])o[mr]\\s+(\\w{3,${3 + (iter % 5)}})`, "g");
  sink += [...text.matchAll(re)].length;
}
console.log(`sink=${sink}`);
