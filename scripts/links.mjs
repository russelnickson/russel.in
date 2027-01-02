// Do the pages we point at still exist? Run once a week by .github/workflows/links.yml, or by hand: node scripts/links.mjs
// Many sites turn robots away, so only "not found", "gone" or no such site counts as broken.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : join(d, e.name)));
// These answer "not found" to robots and open fine for people (last looked at by hand on 1 January 2027).
const SHY = /^https:\/\/www\.ftc\.gov\//;
const at = {};
for (const f of [...walk("public").filter((f) => f.endsWith(".html")), "src/apps/casper/notes.json"]) for (const [, u] of readFileSync(f, "utf8").matchAll(/(?:href="|"url":\s*")(https:\/\/[^"]+)/g)) if (!/wa\.me|dash\.cloudflare|russel\.in\/|static\./.test(u)) (at[u.replaceAll("&amp;", "&").split("#")[0]] ??= new Set()).add(f);
const look = async (u) => { try { return (await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (link check)" }, signal: AbortSignal.timeout(15000) })).status; } catch (e) { return e.cause?.code || e.name; } };
const got = await Promise.all(Object.keys(at).map(async (u) => [u, await look(u)]));
const gone = got.filter(([u, s]) => !SHY.test(u) && [404, 410, "ENOTFOUND"].includes(s));
for (const [u, s] of got) console.log(s, u);
if (gone.length) { console.error("\nBroken:\n" + gone.map(([u, s]) => `${s} ${u}\n  on ${[...at[u]].join(", ")}`).join("\n")); process.exit(1); }
