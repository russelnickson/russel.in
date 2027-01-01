// Builds public/ from src/ and docs/. No framework: pages are HTML, docs are Markdown.
// Cloudflare Pages serves public/ as it is, so the built files are committed (docs/decisions.md, D3).
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { marked } from "marked";

const OUT = "public";
const site = JSON.parse(read("src/site.json", "utf8"));
const svg = (n) => read(`src/assets/${n}.svg`, "utf8").trim();
const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const put = (p, t) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), t); };

// A page starts with a comment of "key: value" lines: title, description, and optionally theme, script, image.
function parse(text) {
  const m = text.match(/^<!--\n([\s\S]*?)\n-->\n/);
  const meta = Object.fromEntries(m[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  return { meta, body: text.slice(m[0].length) };
}
const fill = (t) => t.replaceAll("{{whatsapp}}", site.whatsapp).replaceAll("{{repo}}", site.repo).replaceAll("{{robot}}", svg("robot"));

const pages = [];
function page(path, { title, description, theme = "day", script, image = "/og.png", index = "yes" }, body) {
  const here = ([, href]) => (path === href || (href === "/docs/" && path.startsWith("/docs/")) ? ' aria-current="page"' : "");
  const html = `<!DOCTYPE html>
<html lang="en-GB" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${index === "no" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site.url}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.url}${path}"><meta property="og:image" content="${site.url}${image}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${theme === "night" ? "#0f1219" : "#fff8ee"}"><link rel="icon" href="/mark.svg"><link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css">${script ? `<script type="module" src="${script}"></script>` : ""}</head>
<body class="ct" data-theme="${theme}"><a class="skip" href="#main">Skip to the page</a>
<div class="w site-head"><header class="ct-header"><a href="/" aria-label="${site.name}, home">${svg("word-techi")}</a><nav aria-label="Main">${site.nav.map((n) => `<a href="${n[1]}"${here(n)}>${n[0]}</a>`).join("")}</nav></header></div>
<div id="main">${fill(body).trim()}</div>
<div class="ct site-foot" data-theme="night"><div class="w"><footer class="ct-footer"><div>${svg("word-russel")}</div><ul>${site.nav.map((n) => `<li><a href="${n[1]}">${n[0]}</a></li>`).join("")}<li><a href="/docs/privacy">Privacy</a></li><li><a href="${site.repo}">GitHub</a></li></ul></footer></div></div>
</body></html>
`;
  put(path.endsWith("/") ? `${path}index.html` : `${path}.html`, html);
  if (index !== "no") pages.push(path);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
cpSync("src/assets/fonts", `${OUT}/fonts`, { recursive: true });
for (const f of ["mark.svg", "og.png", "og-loan.png"]) cpSync(`src/assets/${f}`, `${OUT}/${f}`);
cpSync("src/style.css", `${OUT}/style.css`);
cpSync("src/_headers", `${OUT}/_headers`);

for (const [file, path] of [["index", "/"], ["dev", "/dev"], ["help", "/help"], ["404", "/404"]]) {
  const { meta, body } = parse(read(`src/pages/${file}.html`, "utf8"));
  page(path, meta, body);
}

// Apps: every folder in src/ with an index.html becomes /<folder>/.
for (const dir of readdirSync("src").filter((d) => d !== "pages").filter((d) => { try { return statSync(`src/${d}/index.html`).isFile(); } catch { return false; } })) {
  const { meta, body } = parse(read(`src/${dir}/index.html`, "utf8"));
  page(`/${dir}/`, meta, body);
  for (const f of readdirSync(`src/${dir}`)) if (f !== "index.html") cpSync(`src/${dir}/${f}`, `${OUT}/${dir}/${f}`);
}

// Docs: the same Markdown you read on GitHub.
const curl = (t) => t.replace(/(?<=\w)(?:'|&#39;)(?=\w)/g, "\u2019");
const docs = site.docs.map((slug) => {
  const text = read(`docs/${slug}.md`, "utf8");
  const [, title, lead, rest] = text.match(/^# (.+)\n\n(.+)\n\n([\s\S]*)$/).map(curl);
  const html = curl(marked.parse(rest)).replace(/href="([a-z0-9-]+)\.md(#[^"]*)?"/g, (_, s, h = "") => `href="/docs/${s}${h}"`).replace(/<table>/g, '<div class="tbl" tabindex="0" role="region" aria-label="Table"><table>').replace(/<\/table>/g, "</table></div>").replace(/<pre>/g, '<pre tabindex="0">');
  page(`/docs/${slug}`, { title: `${title}, ${site.name}`, description: lead }, `<main class="w page"><p><a class="ct-link lk" href="/docs/">All docs</a></p><h1 class="ct-display">${esc(title)}</h1><p class="ct-lead">${esc(lead)}</p><div class="md">${html}</div><p style="margin-top:56px"><a class="ct-link lk" href="${site.repo}/blob/main/docs/${slug}.md">See this page on GitHub</a></p></main>`);
  return { slug, title, lead };
});
page("/docs/", { title: `Docs, ${site.name}`, description: "How everything on russel.in works, what I decided and why, and what changed." }, `<main class="w page"><h1 class="ct-display">Docs</h1><p class="ct-lead">How everything here works, what I decided and why, and what changed.</p><ul class="rows">${docs.map((d) => `<li><a href="/docs/${d.slug}"><b>${esc(d.title)}</b><span>${esc(d.lead)}</span></a></li>`).join("")}</ul></main>`);

put("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);

// version.json names this exact build, so the live check can tell when it is the one being served.
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : join(d, e.name)));
const hash = createHash("sha256");
for (const f of walk(OUT).sort()) hash.update(relative(OUT, f)).update(read(f));
put("version.json", JSON.stringify({ build: hash.digest("hex").slice(0, 12) }) + "\n");
console.log(`Built ${pages.length} pages.`);
