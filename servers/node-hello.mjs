import { createServer } from "node:http";
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("Hello, world!");
});
server.listen(0, () => console.log(`http://localhost:${server.address().port}/`));
