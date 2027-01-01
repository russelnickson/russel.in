// Serves public/ the way Cloudflare Pages does: clean addresses, 404.html, the headers in _headers, _redirects and functions/api/.
// The AI and the email sender here are pretend ones, so running and testing the site is free. scripts/ask.mjs asks the real AI.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };
const common = Object.fromEntries(readFileSync("public/_headers", "utf8").split(/\n(?=\/)/)[0].split("\n").slice(1).filter((l) => l.trim()).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
const isFile = (f) => existsSync(f) && statSync(f).isFile();

const moved = Object.fromEntries(readFileSync("public/_redirects", "utf8").trim().split("\n").map((l) => { const [from, to, code] = l.split(/\s+/); return [from, [Number(code), to]]; }));

const AI = {
  async run(_, { messages }) {
    const asked = messages.at(-1).content;
    if (asked === "be resting") throw new Error("out of free answers");
    const say = ["This is a pretend answer to: ", asked, ". Have a look at /loan/ or /docs/loan.", "\n\nIt isn\u2019t the real model."];
    return new Blob([...say.map((t) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`), "data: [DONE]\n\n"]).stream();
  },
};
// A pretend Resend, with the two things the function relies on: a repeated key is refused if the report changed, and a bad address gets 422.
const real = globalThis.fetch, sent = new Map();
globalThis.fetch = async (url, o) => {
  if (url !== "https://api.resend.com/emails") return real(url, o);
  const key = o.headers["idempotency-key"], say = (status, name) => new Response(JSON.stringify({ name }), { status });
  if (o.body.includes("refused@")) return say(422, "validation_error");
  if (o.body.includes("down@")) return say(500, "internal_server_error");
  if (sent.has(key) && sent.get(key) !== o.body) return say(409, "invalid_idempotent_request");
  sent.set(key, o.body);
  return say(200);
};
// A pretend D1, with the real SQL, in memory.
const sql = new DatabaseSync(":memory:"); for (const f of ["0001_feedback", "0002_arrivals"]) sql.exec(readFileSync(`db/${f}.sql`, "utf8"));
const DB = { prepare: (q) => { const s = sql.prepare(q); let v = []; const me = { bind: (...x) => ((v = x), me), first: async () => s.get(...v), run: async () => s.run(...v) }; return me; } };
const EMAIL = process.env.NO_EMAIL ? {} : { RESEND_KEY: "pretend", EMAIL_FROM: "Curious Techi <reports@example.com>" };
async function api(file, req, res) {
  const mod = await import(pathToFileURL(file)), run = mod[req.method === "POST" ? "onRequestPost" : "onRequestGet"];
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  const r = await run({ request, env: { AI, DB, ...EMAIL } });
  res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
}

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (moved[path]) return res.writeHead(moved[path][0], { location: moved[path][1] }).end();
  const fn = /^\/api\/[a-z0-9-]+$/.test(path) && `functions${path}.js`;
  if (fn && isFile(fn)) return api(fn, req, res).catch((e) => { console.error(e); res.writeHead(500).end(); });
  const base = join("public", normalize(path));
  let file = path.endsWith("/") ? join(base, "index.html") : [base, `${base}.html`].find(isFile);
  if (!file && isFile(join(base, "index.html"))) return res.writeHead(308, { location: `${path}/` }).end();
  const found = file && isFile(file) && !path.startsWith("/_");
  if (!found) file = "public/404.html";
  res.writeHead(found ? 200 : 404, { ...common, "content-type": types[extname(file)] || "application/octet-stream" }).end(readFileSync(file));
}).listen(port, () => console.log(`http://localhost:${port}`));
