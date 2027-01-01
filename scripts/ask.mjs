// Asks the real Casper his test questions, so a person can read the answers before a change goes live.
// node scripts/ask.mjs https://your-preview.russel-in.pages.dev
import { readFileSync } from "node:fs";
import { grade } from "../functions/api/console.js";
const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base) { console.error("Give it the address to ask."); process.exit(1); }
const tests = JSON.parse(readFileSync("src/apps/casper/tests.json", "utf8"));
const one = async (t) => {
  const r = await fetch(`${base}/api/casper`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ messages: [{ role: "user", content: t.q }] }), signal: AbortSignal.timeout(45000) }).catch((e) => e);
  const said = r.ok ? (await r.text()).trim() : "", from = r.ok ? JSON.parse(decodeURIComponent(r.headers.get("x-sources") || "[]")) : [], why = r.ok ? grade(t, said, from) : [String(r.status ?? r)];
  const used = [...new Set([...said.matchAll(/\[([\d, ]+)\]/g)].flatMap((m) => m[1].split(",").map(Number)))].map((n) => `[${n}] ${from[n - 1]?.t}`).join("; ");
  return { ok: !why.length, show: `\n${why.length ? "LOOK" : "ok  "} ${t.q}\n${said}${used ? `\n     ${used}` : ""}${why.length ? `\n     ${why.join(". ")}` : ""}` };
};
const out = [];
for (let i = 0; i < tests.length; i += 5) out.push(...await Promise.all(tests.slice(i, i + 5).map(one)));
console.log(out.map((o) => o.show).join("\n"));
const bad = out.filter((o) => !o.ok).length;
console.log(`\n${tests.length - bad} of ${tests.length} passed the simple rules. Now read them.`);
process.exit(bad ? 1 : 0);
