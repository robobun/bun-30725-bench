let sink = 0;
for (let iter = 0; iter < 100_000; iter++) {
  const r = new Response(`body-${iter}`, { status: 200, headers: { "x-i": String(iter) } });
  sink += r.status;
}
console.log(`sink=${sink & 0xffff}`);
