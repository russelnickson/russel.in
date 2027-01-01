import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { clean, pick, prompt, onRequestGet, onRequestPost } from "../functions/api/twin.js";
import { APPS } from "../functions/lib/know.js";

const post = (body, headers = { origin: "https://russel.in" }, env = {}) => onRequestPost({ request: new Request("https://russel.in/api/twin", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) }), env });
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

test("when the model stops, the twin rests and nothing is billed", async () => {
  assert.equal((await post(ask("hi"))).status, 503);
  assert.equal((await post(ask("hi"), undefined, { AI: { run: async () => { throw new Error("4006"); } } })).status, 503);
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ok: false });
});

test("it finds the right part of the site", () => {
  for (const [q, path] of [["Why doesn't it match my bank?", "/help/loan"], ["Who can see what I type to the twin?", "/docs/privacy"], ["Does it work for a flat rate loan?", "/help/loan"], ["Do you use cookies or tracking?", "/docs/privacy"], ["How do I save my report as a PDF?", "/help/loan"]])
    assert.ok(pick(q, 3).some((p) => p.path.endsWith(path)), q);
  assert.deepEqual(pick("zzzz"), []);
});

test("it knows every app, and nothing typed is logged", () => {
  for (const a of readdirSync("src/apps")) assert.ok(APPS.includes(`(/${a}/)`), a);
  assert.doesNotMatch(readFileSync("functions/api/twin.js", "utf8"), /console\./);
});
