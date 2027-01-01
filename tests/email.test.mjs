import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestGet, onRequestPost } from "../functions/api/email.js";
import { REPORTS } from "../functions/lib/reports.js";

const env = { RESEND_KEY: "k", EMAIL_FROM: "x@example.com" }, loan = { p: 3500000, n: 20, k: 5, r: 8, more: 3000, yearly: 1 };
const post = (body, { origin = "https://russel.in", env: e = env } = {}) => onRequestPost({ request: new Request("https://russel.in/api/email", { method: "POST", headers: origin ? { origin } : {}, body: typeof body === "string" ? body : JSON.stringify(body) }), env: e });
const mail = (o = {}) => ({ app: "loan", to: "me@example.com", data: loan, ...o });
// A pretend Resend that remembers keys, like the real one.
function resend(answer) {
  const sent = new Map(), calls = [];
  globalThis.fetch = async (url, o) => {
    const key = o.headers["idempotency-key"]; calls.push({ url, key, ...JSON.parse(o.body) });
    if (answer) return new Response(JSON.stringify(answer[1]), { status: answer[0] });
    if (sent.has(key) && sent.get(key) !== o.body) return new Response('{"name":"invalid_idempotent_request"}', { status: 409 });
    sent.set(key, o.body); return new Response("{}");
  };
  return { sent, calls };
}

test("it sends the right report, once, to one address", async () => {
  const { calls, sent } = resend();
  assert.equal((await post(mail())).status, 200);
  assert.equal((await post(mail())).status, 200);
  assert.equal(sent.size, 1);
  const m = calls[0];
  assert.equal(m.url, "https://api.resend.com/emails");
  assert.deepEqual(m.to, ["me@example.com"]);
  for (const t of [m.text, m.html]) for (const say of ["₹13.2 lakh", "₹6.1 lakh less interest", "3 years 9 months sooner", "not on any list"]) assert.ok(t.includes(say), say);
  assert.ok(m.html.includes("https://russel.in/mail.jpg"));
  const [pdf] = m.attachments;
  assert.equal(pdf.filename, "my-loan-check.pdf");
  assert.ok(atob(pdf.content).startsWith("%PDF-") && atob(pdf.content).length < 80000);
  assert.ok(!m.key.includes("me@") && m.key.length <= 256);
});

test("three different reports to an address in a day, then no more", async () => {
  const { sent } = resend(), codes = [];
  for (const k of [1, 2, 3, 4]) codes.push((await post(mail({ to: k % 2 ? "me@example.com" : "ME@example.com", data: { ...loan, k } }))).status);
  assert.deepEqual(codes, [200, 200, 200, 429]);
  assert.equal(sent.size, 3);
});

test("nothing but sensible numbers and one address gets through", async () => {
  const { calls } = resend();
  assert.equal((await post(mail(), { origin: "https://elsewhere.example" })).status, 403);
  assert.equal((await post(mail(), { origin: "" })).status, 403);
  assert.equal((await post("x".repeat(2001))).status, 413);
  const bad = ["nope", "null", ...["", "me", "a@b.com,c@d.com", "a@b.com\nbcc:c@d.com", "Me <a@b.com>", ["a@b.com"], "a b@c.com"].map((to) => mail({ to })), mail({ app: "twin" }), mail({ app: "constructor" }), mail({ app: ["loan"], data: null }),
    ...[{ p: "<b>hi</b>" }, { p: 1e12 }, { n: 0 }, { k: 20 }, { r: 0 }, { cut: 9 }, { more: -1 }, { e: 1000 }].map((d) => mail({ data: { ...loan, ...d } }))];
  for (const b of bad) assert.equal((await post(b)).status, 400, JSON.stringify(b));
  assert.equal(calls.length, 0);
});

test("a sender that's off, used up or down says so", async () => {
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ok: false });
  assert.deepEqual(await onRequestGet({ env }).json(), { ok: true });
  assert.equal((await post(mail(), { env: {} })).status, 503);
  for (const [status, name, want] of [[429, "daily_quota_exceeded", 503], [401, "missing_api_key", 503], [409, "concurrent_idempotent_requests", 503], [422, "validation_error", 400]]) {
    resend([status, { name }]);
    assert.equal((await post(mail())).status, want, name);
  }
  globalThis.fetch = async () => { throw new Error("down"); };
  assert.equal((await post(mail())).status, 503);
});

test("nothing is logged, and every report has its parts", () => {
  assert.doesNotMatch(readFileSync("functions/api/email.js", "utf8"), /console\./);
  for (const [app, r] of Object.entries(REPORTS)) for (const f of ["fromNumbers", "plain", "html", "page", "about"]) assert.equal(typeof r[f], "function", `${app}.${f}`);
});
