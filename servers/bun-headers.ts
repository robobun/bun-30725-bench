// Header-heavy request/response handling (Headers object churn per request).
const server = Bun.serve({
  port: 0,
  fetch(req) {
    const h = new Headers();
    req.headers.forEach((v, k) => h.set(`x-echo-${k}`, v));
    h.set("x-request-time", String(Date.now()));
    h.set("cache-control", "no-store");
    return new Response("ok", { headers: h });
  },
});
console.log(`http://localhost:${server.port}/`);
