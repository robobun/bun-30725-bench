// Express server that parses JSON request bodies and responds with a JSON body
// of similar size — exercises body buffering, JSON parse/stringify, and the
// node:http compatibility path.
import express from "express";

const app = express();
app.use(express.json({ limit: "1mb" }));

app.post("/echo", (req, res) => {
  const items = req.body?.items ?? [];
  res.json({
    count: items.length,
    items: items.map((it) => ({ ...it, echoed: true })),
  });
});

const server = app.listen(0, () => {
  console.log(`http://localhost:${server.address().port}/echo`);
});
