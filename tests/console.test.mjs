import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { onRequestGet, onRequestPost, grade, scramble } from "../functions/api/console.js";

const site = "https://russel.in";
async function start() {
  const sql = new DatabaseSync(":memory:"); for (const f of ["0001_feedback", "0002_arrivals", "0003_casper"]) sql.exec(readFileSync(`db/${f}.sql`, "utf8"));
  const DB = { prepare: (q) => { const s = sql.prepare(q); let v = []; const me = { bind: (...x) => ((v = x), me), first: async () => s.get(...v) ?? null, run: async () => s.run(...v), all: async () => ({ results: s.all(...v) }) }; return me; } };
  sql.prepare("INSERT INTO keys (hash, kind) VALUES (?, 'owner')").run(await scramble("owner", "owner@example.com"));
  const env = { DB, RESEND_KEY: "x", EMAIL_FROM: "x" }; let jobs = [];
  const post = async (body, { cookie = "", origin = site } = {}) => { const r = await onRequestPost({ request: new Request(`${site}/api/console`, { method: "POST", headers: { origin, cookie }, body: JSON.stringify(body) }), env, waitUntil: (p) => jobs.push(p) }); await Promise.all(jobs); return r; };
  return { sql, env, post };
}
async function code(post, to = "owner@example.com") {
  const real = globalThis.fetch, mails = []; globalThis.fetch = async (_, o) => { mails.push(JSON.parse(o.body)); return new Response("{}"); };
  try { const { ticket } = await (await post({ do: "code", to })).json(); return { ticket, mails, code: mails[0]?.text.slice(0, 9) }; } finally { globalThis.fetch = real; }
}

test("only the owner's address gets a code, and nobody can tell", async () => {
  const { post } = await start(), a = await code(post), b = await code(post, "stranger@example.com");
  assert.equal(a.mails.length, 1); assert.deepEqual(a.mails[0].to, ["owner@example.com"]);
  assert.equal(b.mails.length, 0); assert.equal(a.ticket.length, b.ticket.length);
});

test("a code works once, with its own ticket, for five tries and ten minutes", async () => {
  const { post, sql } = await start(), a = await code(post), b = await code(post);
  const go = (ticket, c) => post({ do: "enter", ticket, code: c }).then((r) => r.status);
  assert.equal(await go(b.ticket, a.code), 401);
  for (let i = 0; i < 5; i++) assert.equal(await go(a.ticket, "1"), 401);
  assert.equal(await go(a.ticket, a.code), 401);
  sql.exec("UPDATE keys SET until = 1 WHERE kind = 'code'");
  assert.equal(await go(b.ticket, b.code), 401);
  sql.exec("DELETE FROM keys WHERE kind = 'code'");
  const c = await code(post);
  assert.equal(await go(c.ticket, c.code), 200);
  assert.equal(await go(c.ticket, c.code), 401);
});

test("five codes an hour", async () => {
  const { post } = await start(); let n = 0;
  for (let i = 0; i < 8; i++) n += (await code(post)).mails.length;
  assert.equal(n, 5);
});

test("nothing works without signing in, or from another site", async () => {
  const { post, env } = await start();
  for (const d of ["all", "save", "back", "remove", "test", "untest", "say", "run", "leave"]) assert.equal((await post({ do: d })).status, 401, d);
  assert.equal((await post({ do: "all" }, { cookie: `__Host-console=${"a".repeat(64)}` })).status, 401);
  assert.equal((await post({ do: "all" }, { origin: "https://elsewhere.example" })).status, 403);
  assert.deepEqual(await (await onRequestGet({ request: new Request(`${site}/api/console`), env })).json(), { in: false });
});

test("notes can be changed, taken back one step, and a live one can't be deleted", async () => {
  const { post, sql } = await start(), c = await code(post), r = await post({ do: "enter", ...c }), set = r.headers.get("set-cookie"), cookie = set.split(";")[0];
  for (const w of ["Secure", "HttpOnly", "SameSite=Strict"]) assert.ok(set.includes(w));
  assert.ok(!JSON.stringify(sql.prepare("SELECT * FROM keys").all()).includes(cookie.split("=")[1]), "the pass itself isn't stored");
  const act = async (b) => { const x = await post(b, { cookie }); return { status: x.status, ...(await x.json()) }; };
  const all = await act({ do: "all" }), n = all.notes.find((x) => x.kind === "fact");
  assert.equal((await act({ do: "all" })).notes.length, all.notes.length);
  await act({ do: "save", ...n, text: "New words" });
  assert.equal((await act({ do: "all" })).notes.find((x) => x.id === n.id).text, "New words");
  await act({ do: "back", id: n.id });
  assert.equal((await act({ do: "all" })).notes.find((x) => x.id === n.id).text, n.text);
  await act({ do: "remove", id: n.id });
  assert.ok((await act({ do: "all" })).notes.some((x) => x.id === n.id));
  assert.equal((await act({ do: "save", kind: "fact", title: "t", text: "t", state: "live" })).status, 400);
  assert.equal((await act({ do: "save", title: "t", text: "t", url: "javascript:alert(1)" })).status, 400);
  await act({ do: "leave" });
  assert.equal((await act({ do: "all" })).status, 401);
});

test("the simple rules catch what they should", () => {
  const t = { must: "loan, emi", never: "you should" };
  assert.deepEqual(grade(t, "Your EMI pays both [1].", [{}]), []);
  assert.equal(grade(t, "You should relax \u2014 \u{1F47B} [4]", [{}]).length, 5);
});
