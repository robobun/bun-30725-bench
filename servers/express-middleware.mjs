// Express with a small middleware stack: timing, auth-ish gate, JSON body.
import express from "express";
const app = express();
app.use((req, _res, next) => { req.t0 = Date.now(); next(); });
app.use((req, res, next) => {
  if (req.headers["x-deny"]) return res.status(403).end();
  next();
});
app.use(express.json({ limit: "1mb" }));
app.post("/echo", (req, res) => {
  res.set("x-elapsed", String(Date.now() - req.t0));
  res.json({ count: req.body?.items?.length ?? 0, items: req.body?.items ?? [] });
});
const server = app.listen(0, () => console.log(`http://localhost:${server.address().port}/echo`));
