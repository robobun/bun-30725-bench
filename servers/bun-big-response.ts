// 256 KB response from a shared buffer (large writes, minimal allocation).
const payload = Buffer.alloc(256 * 1024, "z");
const server = Bun.serve({
  port: 0,
  fetch() {
    return new Response(payload);
  },
});
console.log(`http://localhost:${server.port}/`);
