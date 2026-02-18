import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const PORT = 8080;
const GATEWAY = "http://127.0.0.1:18789";
const DIR = new URL(".", import.meta.url).pathname;

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

createServer(async (req, res) => {
  // Proxy /api/* → gateway
  if (req.url.startsWith("/api/")) {
    const target = GATEWAY + req.url.slice(4); // strip /api prefix
    try {
      const headers = { "Content-Type": "application/json" };
      if (req.headers.authorization) headers["Authorization"] = req.headers.authorization;
      let body;
      if (req.method === "POST") {
        body = await new Promise((resolve) => {
          const chunks = [];
          req.on("data", (c) => chunks.push(c));
          req.on("end", () => resolve(Buffer.concat(chunks)));
        });
      }
      const resp = await fetch(target, { method: req.method, headers, body });
      res.writeHead(resp.status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(Buffer.from(await resp.arrayBuffer()));
    } catch (e) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end();
    return;
  }

  // Static files
  const filePath = join(DIR, req.url === "/" ? "index.html" : req.url);
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": MIME[extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(PORT, "0.0.0.0", () => console.log(`Dashboard: http://0.0.0.0:${PORT}`));
