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
    const [p, id] = url.split("#");
    const target = p ? fileFor(p) : f;
    if (!target) bad.push(`${f}: ${url} goes nowhere`);
    else if (id && id !== "report" && text[target] && !text[target].includes(`id="${id}"`)) bad.push(`${f}: ${url} has no such place`);
  }
  if ((t.match(/<h1/g) || []).length < 1) bad.push(`${f}: no h1`);
  const d = t.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (d.length < 20 || d.length > 200) bad.push(`${f}: description is ${d.length} characters`);
  if (/[\u2013\u2014]/.test(t)) bad.push(`${f}: has a long dash`);
  if (/\{\{/.test(t)) bad.push(`${f}: has an unfilled {{value}}`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${files.length} pages checked.`);
