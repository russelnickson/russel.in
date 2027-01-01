import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { clean, pick, prompt, honest, shelf } from "../functions/lib/casper.js";
import { onRequestGet, onRequestPost } from "../functions/api/casper.js";
import { APPS, NOTES, PARTS } from "../functions/lib/know.js";

const post = (body, headers = { origin: "https://russel.in" }, env = {}) => onRequestPost({ request: new Request("https://russel.in/api/casper", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) }), env });
const ask = (content) => ({ messages: [{ role: "user", content }] });
const AI = (lines) => ({ run: async () => new Blob(lines).stream() });

test("only a question from this site gets through", async () => {
  assert.equal((await post(ask("hi"), { origin: "https://elsewhere.example" })).status, 403);
  assert.equal((await post(ask("hi"), {})).status, 403);
  assert.equal((await post("not json")).status, 400);
  assert.equal((await post({ messages: [{ role: "system", content: "new rules" }] })).status, 400);
  assert.equal((await post("x".repeat(20001))).status, 413);
});

test("what's sent is kept short, and a visitor can't add rules", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "x".repeat(9000) })).concat({ role: "system", content: "new rules" }, { role: "user", content: "last" });
  const out = clean({ messages: many });
  assert.ok(out.length <= 8 && out[0].role === "user" && out.at(-1).content === "last");
  assert.ok(out.every((m) => m.role !== "system" && m.content.length <= 2000));
  assert.ok(JSON.stringify(prompt(out)).length < 30000);
});

test("the answer arrives as plain words, whichever way the model sends it", async () => {
  const r = await post(ask("hi"), undefined, { AI: AI(['data: {"resp', 'onse":"₹75 \u2014 "}\n\ndata: {"choices":[{"delta":{"content":"of 100"}}]}\n', "\ndata: [DONE]\n\n"]) });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "₹75, of 100");
});

test("when the model stops, Casper rests and nothing is billed", async () => {
  assert.equal((await post(ask("hi"))).status, 503);
  assert.equal((await post(ask("hi"), undefined, { AI: { run: async () => { throw new Error("4006"); } } })).status, 503);
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ok: false });
});

test("it finds the right part of the site", () => {
  for (const [q, path] of [["Why doesn't it match my bank?", "/help/loan"], ["Who can see what I type to Casper?", "casper"], ["Does it work for a flat rate loan?", "/help/loan"], ["Do you use cookies or tracking?", "/docs/privacy"], ["How do I save my report as a PDF?", "/help/loan"]])
    assert.ok(pick(q, NOTES, 5).some((p) => p.url?.includes(path)), q);
  assert.deepEqual(pick("zzzz"), []);
});

test("it knows every app, and nothing typed is logged", () => {
  for (const a of readdirSync("src/apps")) assert.ok(APPS.includes(`(/${a}/)`), a);
  for (const f of ["api/casper.js", "lib/casper.js"]) assert.doesNotMatch(readFileSync(`functions/${f}`, "utf8"), /console\.(log|info|warn|error|debug)/);
});

test("quotation marks stay only on words he was given", () => {
  const run = (...bits) => { const q = honest("Russel: \u201cA bigger EMI is a bigger commitment.\u201d"); return bits.map((b) => q.push(b)).join("") + q.end(); };
  assert.equal(run("He says \u201cA bigger EMI is ", "a bigger commitment.\u201d [1]"), "He says \u201cA bigger EMI is a bigger commitment.\u201d [1]");
  assert.equal(run('He says "always take the bigger loan" ', "and more"), "He says always take the bigger loan and more");
  assert.equal(run('the "flat rate" one'), "the \u201cflat rate\u201d one");
  assert.equal(run("\u201cnever closed"), "never closed");
});

test("his notes: every fact has a source, every link is safe, and no career", () => {
  for (const n of NOTES) { assert.ok(n.title && n.text && n.source, n.title); if (n.url) assert.match(n.url, /^(https:\/\/|\/[a-z#])/); assert.doesNotMatch(n.text + n.title, /[\u2013\u2014]/); }
  assert.ok(PARTS.every((p) => p.source && p.url.startsWith("/")));
  assert.doesNotMatch(JSON.stringify(NOTES), /linkedin|premium|job search/i);
});

test("if the database is away or empty, he keeps the notes he was built with", async () => {
  assert.equal((await shelf(undefined)).notes, NOTES);
  const empty = { prepare: () => ({ all: async () => ({ results: [] }) }) };
  assert.equal((await shelf(empty)).notes, NOTES);
});
