// Serves public/ the way Cloudflare Pages does: clean addresses, 404.html, the headers in _headers, _redirects and functions/api/.
// The AI and the email sender here are pretend ones, so running and testing the site is free. scripts/ask.mjs asks the real AI.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { readFileSync, existsSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };
const common = Object.fromEntries(readFileSync("public/_headers", "utf8").split(/\n(?=\/)/)[0].split("\n").slice(1).filter((l) => l.trim()).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
const isFile = (f) => existsSync(f) && statSync(f).isFile();

const moved = Object.fromEntries(readFileSync("public/_redirects", "utf8").trim().split("\n").map((l) => { const [from, to, code] = l.split(/\s+/); return [from, [Number(code), to]]; }));

const AI = {
  async run(_, { messages, stream }) {
    const asked = messages.at(-1).content;
    if (!stream) return { response: '{"fact":5,"kind":4,"why":"A pretend judge"}' };
    if (asked === "be resting") throw new Error("out of free answers");
    if (asked === "be slow") return new ReadableStream({ async start(c) { const e = new TextEncoder(); try { for (const w of "One slow word at a time and then some more".split(" ")) { c.enqueue(e.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: `${w} ` } }] })}\n\n`)); await new Promise((r) => setTimeout(r, 700)); } c.close(); } catch { /* stopped */ } } });
    const say = ["This is a pretend answer to: ", asked, " [1]. He said \u201ca quote that is not in my notes\u201d. Have a look at /loan/ or /docs/loan.", "\n\nIt isn\u2019t the real model."];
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
  if (!key) codes.push(JSON.parse(o.body).subject.match(/^[\d ]+/)[0].trim()); else sent.set(key, o.body);
  return say(200);
};
// A pretend D1, with the real SQL, in memory.
const sql = new DatabaseSync(":memory:"); for (const f of ["0001_feedback", "0002_arrivals", "0003_casper"]) sql.exec(readFileSync(`db/${f}.sql`, "utf8"));
const DB = { prepare: (q) => { const s = sql.prepare(q); let v = []; const me = { bind: (...x) => ((v = x), me), first: async () => s.get(...v), run: async () => s.run(...v), all: async () => ({ results: s.all(...v) }) }; return me; } };
// The console's owner here is owner@example.com, and /last-code?ticket= says what was sent to them.
const codes = [], sha = (t) => createHash("sha256").update(t).digest("hex"); sql.prepare("INSERT INTO keys (hash, kind) VALUES (?, 'owner')").run(sha("russel.in owner owner@example.com"));
const EMAIL = process.env.NO_EMAIL ? {} : { RESEND_KEY: "pretend", EMAIL_FROM: "Tinker Labs <reports@example.com>" };
async function api(file, req, res) {
  const mod = await import(pathToFileURL(file)), run = mod[req.method === "POST" ? "onRequestPost" : "onRequestGet"];
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  const r = await run({ request, env: { AI, DB, ...EMAIL }, waitUntil() {} });
  res.writeHead(r.status, Object.fromEntries(r.headers));
  if (r.body) { const reader = r.body.getReader(); res.on("close", () => reader.cancel().catch(() => {})); for (let x; !(x = await reader.read()).done;) res.write(x.value); }
  res.end();
}

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (moved[path]) return res.writeHead(moved[path][0], { location: moved[path][1] }).end();
  if (path === "/last-code") { const t = new URL(req.url, "http://x").searchParams.get("ticket"), row = sql.prepare("SELECT code FROM keys WHERE hash = ?").get(sha(`russel.in ticket ${t}`)); return res.end(codes.find((c) => sha(`russel.in ${t} ${c.replace(" ", "")}`) === row?.code) || ""); };
  const fn = /^\/api\/[a-z0-9-]+$/.test(path) && `functions${path}.js`;
  if (fn && isFile(fn)) return api(fn, req, res).catch((e) => { console.error(e); res.writeHead(500).end(); });
  const base = join("public", normalize(path));
  let file = path.endsWith("/") ? join(base, "index.html") : [base, `${base}.html`].find(isFile);
  if (!file && isFile(join(base, "index.html"))) return res.writeHead(308, { location: `${path}/` }).end();
  const found = file && isFile(file) && !path.startsWith("/_");
  if (!found) file = "public/404.html";
  res.writeHead(found ? 200 : 404, { ...common, "content-type": types[extname(file)] || "application/octet-stream" }).end(readFileSync(file));
}).listen(port, () => console.log(`http://localhost:${port}`));
