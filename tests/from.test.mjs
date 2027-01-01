import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { onRequestGet, onRequestPost } from "../functions/api/from.js";

function d1() {
  const sql = new DatabaseSync(":memory:"); sql.exec(readFileSync("db/0002_arrivals.sql", "utf8"));
  return { sql, prepare: (q) => { const s = sql.prepare(q); let v = []; const me = { bind: (...x) => ((v = x), me), first: async () => s.get(...v), run: async () => s.run(...v) }; return me; } };
}
const post = async (DB, body, origin = "https://russel.in") => (await onRequestPost({ env: { DB }, request: new Request("https://russel.in/api/from", { method: "POST", headers: { origin }, body: typeof body === "string" ? body : JSON.stringify(body) }) })).status;
const all = (DB) => DB.sql.prepare("SELECT page, source, medium, campaign, n FROM arrivals").all().map((r) => ({ ...r }));

test("visits add up into one total a day for each set of tags", async () => {
  const DB = d1();
  for (const source of ["LinkedIn", "linkedin", " linkedin! "]) assert.equal(await post(DB, { page: "/loan/", source, medium: "Post", campaign: "New Year" }), 200);
  assert.deepEqual(all(DB), [{ page: "/loan/", source: "linkedin", medium: "post", campaign: "new-year", n: 3 }]);
});

test("only known pages and plain tags get in, and never an email address", async () => {
  const DB = d1();
  assert.equal(await post(DB, { page: "/loan/", source: "x" }, "https://elsewhere.example"), 403);
  assert.equal(await post(DB, "x".repeat(1001)), 413);
  for (const bad of ["nope", "null", { page: "/nowhere", source: "x" }, { page: "/loan/", source: "" }, { page: "/loan/", source: "me@example.com" }, { page: "/loan/", source: 5 }]) assert.equal(await post(DB, bad), 400, JSON.stringify(bad));
  assert.equal(await post(DB, { page: "/", source: "mail", campaign: "me@example.com" }), 200);
  assert.deepEqual(all(DB), [{ page: "/", source: "mail", medium: "", campaign: "", n: 1 }]);
});

test("made-up tags are lumped together, the day has a limit, and old rows go", async () => {
  const DB = d1(), day = new Date().toISOString().slice(0, 10), add = DB.sql.prepare("INSERT INTO arrivals (day, page, source, n) VALUES (?, '/', ?, ?)");
  add.run("2020-01-01", "old", 1);
  await post(DB, { page: "/", source: "a" });
  assert.equal(all(DB).length, 1);
  for (let i = 0; i < 199; i++) add.run(day, `s${i}`, 1);
  await post(DB, { page: "/", source: "one-more" });
  assert.ok(all(DB).some((r) => r.source === "other"));
  add.run(day, "big", 5000);
  assert.equal(await post(DB, { page: "/", source: "a" }), 429);
});

test("switched off or broken, it says so, and nothing is logged", async () => {
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ok: false });
  assert.equal(await post(undefined, { page: "/", source: "a" }), 503);
  assert.equal(await post({ prepare() { throw new Error("down"); } }, { page: "/", source: "a" }), 503);
  assert.doesNotMatch(readFileSync("functions/api/from.js", "utf8"), /console\./);
});
