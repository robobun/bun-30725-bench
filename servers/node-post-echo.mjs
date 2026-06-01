import { createServer } from "node:http";
const server = createServer((req, res) => {
  const chunks = [];
  req.on("data", c => chunks.push(c));
  req.on("end", () => {
    const body = JSON.parse(Buffer.concat(chunks).toString() || "{}");
    const out = JSON.stringify({ count: body.items?.length ?? 0, items: body.items ?? [] });
    res.writeHead(200, { "content-type": "application/json" });
    res.end(out);
  });
});
server.listen(0, () => console.log(`http://localhost:${server.address().port}/`));
