let sink = 0;
for (let iter = 0; iter < 200_000; iter++) {
  const u = new URL(`https://example.com/path/${iter}?q=${iter & 7}#frag`);
  u.searchParams.set("extra", "1");
  sink += u.pathname.length;
}
console.log(`sink=${sink & 0xffff}`);
