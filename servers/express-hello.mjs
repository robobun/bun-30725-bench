import express from "express";
const app = express();
app.get("/", (_req, res) => res.send("Hello, world!"));
const server = app.listen(0, () => console.log(`http://localhost:${server.address().port}/`));
