// Reads a JSON request body, transforms it, responds with a JSON body.
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    if (req.method !== "POST") return new Response("POST only", { status: 405 });
    const body = (await req.json()) as { items: { i: number }[] };
    return Response.json({ count: body.items.length, items: body.items.map(it => ({ ...it, echoed: true })) });
  },
});
console.log(`http://localhost:${server.port}/`);
