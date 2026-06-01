// Static + param routes via Bun.serve routes.
const server = Bun.serve({
  port: 0,
  routes: {
    "/": new Response("root"),
    "/b/:id": req => Response.json({ id: req.params.id }),
  },
  fetch() {
    return new Response("fallback", { status: 404 });
  },
});
console.log(`http://localhost:${server.port}/`);
