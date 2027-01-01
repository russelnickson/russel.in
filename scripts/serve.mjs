// Serves public/ the way Cloudflare Pages does: clean addresses, 404.html, and the headers in _headers.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };
const common = Object.fromEntries(readFileSync("public/_headers", "utf8").split(/\n(?=\/)/)[0].split("\n").slice(1).filter((l) => l.trim()).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
const isFile = (f) => existsSync(f) && statSync(f).isFile();

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const base = join("public", normalize(path));
  let file = path.endsWith("/") ? join(base, "index.html") : [base, `${base}.html`].find(isFile);
  if (!file && isFile(join(base, "index.html"))) return res.writeHead(308, { location: `${path}/` }).end();
  const found = file && isFile(file) && !path.startsWith("/_");
  if (!found) file = "public/404.html";
  res.writeHead(found ? 200 : 404, { ...common, "content-type": types[extname(file)] || "application/octet-stream" }).end(readFileSync(file));
}).listen(port, () => console.log(`http://localhost:${port}`));
