// Checks the built site: every internal link and anchor works, every page has the basics, and no long dashes.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : join(d, e.name)));
const files = walk("public").filter((f) => f.endsWith(".html"));
const text = Object.fromEntries(files.map((f) => [f, readFileSync(f, "utf8")]));
const fileFor = (p) => [`public${p}`, `public${p}.html`, `public${p}index.html`].find((f) => !f.endsWith("/") && existsSync(f));
const bad = [];
for (const f of files) {
  const t = text[f];
  for (const [, url] of t.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(url) || url === "#") continue;
    if (/\.md(#|$)/.test(url)) { bad.push(`${f}: ${url} points at a Markdown file`); continue; }
    const [p, id] = url.replace(/\?v=\w+/, "").split("#");
    const target = p ? fileFor(p) : f;
    if (!target) bad.push(`${f}: ${url} goes nowhere`);
    else if (id && text[target] && !text[target].includes(`id="${id}"`)) bad.push(`${f}: ${url} has no such place`);
  }
  if ((t.match(/<h1/g) || []).length < 1) bad.push(`${f}: no h1`);
  const d = t.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (d.length < 20 || d.length > 200) bad.push(`${f}: description is ${d.length} characters`);
  if (/[\u2013\u2014]/.test(t)) bad.push(`${f}: has a long dash`);
  if (/<script[^>]* src="\/[^"]+\.js"|stylesheet" href="[^"]+\.css"/.test(t)) bad.push(`${f}: a script or stylesheet has no version, so browsers could mix old and new`);
  if (/\{\{/.test(t)) bad.push(`${f}: has an unfilled {{value}}`);
}
// The home page tells search engines the site's name, and it must match the one on the page.
const { name: NAME, line: LINE } = JSON.parse(readFileSync("src/site.json", "utf8")), home = text["public/index.html"];
const told = JSON.parse(home.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? "{}");
if (told.name !== NAME || !home.includes(`<title>${NAME}`) || !home.replace(/<[^>]+>/g, "").includes(LINE)) bad.push("public/index.html: the name or line doesn't match src/site.json");
for (const f of files) if (/class="ct-word"[\s\S]*class="ct-word"[\s\S]*class="ct-word"/.test(text[f])) bad.push(`${f}: a name is drawn more than once (top left, and the address at the foot, is enough)`);
for (const f of files) if (/Curious Techi/.test(text[f])) bad.push(`${f}: has the old name`);
// Every app has all its parts, and nothing left over from "npm run new".
const apps = readdirSync("src/apps");
for (const a of apps) {
  const need = ["app.json", "index.html", "card.html", "docs.md", "help.md", "dev.md"].map((f) => `src/apps/${a}/${f}`).concat(`tests/${a}.spec.mjs`);
  for (const f of need) if (!existsSync(f)) bad.push(`${f}: missing`); else if (/\bTODO\b/.test(readFileSync(f, "utf8"))) bad.push(`${f}: still has a TODO`);
  const { order, name, line, live, data, feedback } = JSON.parse(readFileSync(`src/apps/${a}/app.json`, "utf8"));
  if (!feedback?.ask || !feedback.low?.length || !feedback.high?.length) bad.push(`${a}/app.json: "feedback" needs ask, low and high`);
  if (!text[`public/${a}/index.html`].includes('id="fb"')) bad.push(`${a}: index.html needs {{feedback}}`);
  if (!data?.keeps || !data?.sends) bad.push(`${a}/app.json: "data" must say what the app keeps and what it sends`);
  if (!order || !name || !line || !live) bad.push(`${a}/app.json: needs order, name, line and live`);
  else if (!text[`public/${a}/index.html`].includes(live)) bad.push(`${a}: the page doesn't say "${live}", so the live check would fail`);
}
for (const f of walk("public").filter((f) => f.endsWith(".js"))) if (/(?:from|import)\s*\(?\s*["']\.{1,2}\/[^"']+\.js["']/.test(readFileSync(f, "utf8"))) bad.push(`${f}: an import has no version`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${files.length} pages and ${apps.length} apps checked.`);
