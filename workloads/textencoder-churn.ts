const enc = new TextEncoder();
const dec = new TextDecoder();
let sink = 0;
for (let iter = 0; iter < 200_000; iter++) {
  const bytes = enc.encode(`héllo wörld ${iter} ${"é".repeat(iter % 16)}`);
  sink += dec.decode(bytes).length & 7;
}
console.log(`sink=${sink & 0xffff}`);
