const server = Bun.serve({
  port: 0,
  fetch() {
    return new Response("Hello, world!");
  },
});
console.log(`http://localhost:${server.port}/`);
