import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { onRequestGet, onRequestPost } from "../functions/api/feedback.js";

function d1() {
  const sql = new DatabaseSync(":memory:"); sql.exec(readFileSync("db/0001_feedback.sql", "utf8"));
  return { sql, prepare: (q) => { const s = sql.prepare(q); let v = []; const me = { bind: (...x) => ((v = x), me), first: async () => s.get(...v), run: async () => s.run(...v) }; return me; } };
}
const id = (n = 1) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const post = async (DB, body, origin = "https://russel.in") => (await onRequestPost({ env: { DB }, request: new Request("https://russel.in/api/feedback", { method: "POST", headers: { origin }, body: typeof body === "string" ? body : JSON.stringify(body) }) })).status;
const rate = (o = {}) => ({ app: "loan", id: id(), score: 4, pick: "", note: "", ...o });

test("a rating and what follows are one row, with nothing about the person", async () => {
  const DB = d1();
  assert.equal(await post(DB, rate()), 200);
  assert.equal(await post(DB, rate({ score: 5, pick: "Call my bank", note: "Thanks '); DROP TABLE feedback; --" })), 200);
  const rows = DB.sql.prepare("SELECT * FROM feedback").all();
  assert.equal(rows.length, 1);
  assert.deepEqual({ ...rows[0] }, { id: id(), day: new Date().toISOString().slice(0, 10), app: "loan", score: 5, pick: "Call my bank", note: "Thanks '); DROP TABLE feedback; --" });
});

test("only real ratings from this site get in", async () => {
  const DB = d1();
  assert.equal(await post(DB, rate(), "https://elsewhere.example"), 403);
  assert.equal(await post(DB, "x".repeat(4001)), 413);
  for (const bad of ["nope", "null", rate({ app: "nope" }), rate({ app: "constructor" }), rate({ id: "1" }), rate({ score: 6 }), rate({ score: "5" }), rate({ pick: "My own words" }), rate({ score: 1, pick: "Call my bank" }), rate({ note: 5 })]) assert.equal(await post(DB, bad), 400, JSON.stringify(bad));
  assert.equal(DB.sql.prepare("SELECT count(*) n FROM feedback").get().n, 0);
});

test("it stops for the day when full, and forgets after a year", async () => {
  const DB = d1(), add = DB.sql.prepare("INSERT INTO feedback (id, day, app, score) VALUES (?, ?, 'loan', 3)"), day = new Date().toISOString().slice(0, 10);
  add.run("old", "2020-01-01");
  assert.equal(await post(DB, rate()), 200);
  assert.equal(DB.sql.prepare("SELECT count(*) n FROM feedback WHERE id = 'old'").get().n, 0);
  for (let i = 0; i < 499; i++) add.run(`x${i}`, day);
  assert.equal(await post(DB, rate({ id: id(2) })), 429);
});

test("switched off or broken, it says so, and nothing is logged", async () => {
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ok: false });
  assert.equal(await post(undefined, rate()), 503);
  assert.equal(await post({ prepare() { throw new Error("down"); } }, rate()), 503);
  assert.doesNotMatch(readFileSync("functions/api/feedback.js", "utf8"), /console\./);
});
