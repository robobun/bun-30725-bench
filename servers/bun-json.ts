// 8 KB JSON response built per request.
const server = Bun.serve({
  port: 0,
  fetch() {
    const items = Array.from({ length: 200 }, (_, i) => ({ i, payload: "x".repeat(24) }));
    return Response.json({ items });
  },
});
console.log(`http://localhost:${server.port}/`);
