let sink = 0;
for (let iter = 0; iter < 200_000; iter++) {
  const h = new Headers({ "content-type": "application/json", "x-iter": String(iter) });
  h.append("x-extra", "v");
  sink += h.get("x-iter")!.length;
}
console.log(`sink=${sink & 0xffff}`);
