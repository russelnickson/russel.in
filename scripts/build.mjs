// Builds public/ from src/ and docs/. No framework: pages are HTML, docs are Markdown.
// Cloudflare Pages serves public/ as it is, so the built files are committed (docs/decisions.md, D3).
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from "node:fs";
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
const dots = (_, n) => '<i class="on"></i>'.repeat(n) + "<i></i>".repeat(100 - n);
const fill = (t) => t.replace(/\{\{open\}\}([\s\S]*?)\{\{\/open\}\}/g, (_, x) => { const [title, lead] = x.split("|"); return opening(title, lead); }).replaceAll("{{studio}}", () => STUDIO).replace(/\{\{dots (\d+)\}\}/g, dots).replaceAll("{{whatsapp}}", site.whatsapp).replaceAll("{{repo}}", site.repo).replaceAll("{{line}}", site.line).replaceAll("{{name}}", svg("word-tinker-2")).replaceAll("{{casper}}", svg("casper")).replaceAll("{{email}}", read("src/assets/email.html", "utf8").trim()).replace(/\{\{icon ([a-z]+)\}\}/g, (_, n) => svg(n));

// The rating box. Its words come from "feedback" in the app's app.json. Casper gets brighter with each step.
const LIGHT = ["Still dark", "A glimmer", "Getting there", "Clear", "Bright as day"];
const choices = (list, when, ask) => `<fieldset data-when="${when}" hidden><legend>${ask}</legend>${list.map((t) => `<label class="ct-check"><input type="radio" name="fb-pick-${when}" value="${esc(t)}"> ${esc(t)}</label>`).join("")}</fieldset>`;
const rate = (a) => `<section class="ct fb" id="fb" data-theme="night" data-app="${a.slug}" data-score="0"><div class="w">${svg("casper")}
<form><fieldset class="fb-rate"><legend class="ct-heading">${esc(a.feedback.ask)}</legend><div>${LIGHT.map((t, i) => `<label><input type="radio" name="fb-score" value="${i + 1}"><i class="s${i + 1}"></i><span>${t}</span></label>`).join("")}</div></fieldset>
<div class="fb-more" hidden>${choices(a.feedback.low, "low", "What’s still dark?")}${choices(a.feedback.high, "high", "What will you do next?")}<label for="fb-note">Anything you’d change? <span class="ct-muted">If you like</span></label><textarea id="fb-note" rows="2" maxlength="500"></textarea><button class="ct-btn">${svg("send")}Send</button></div>
<p class="ct-small" role="status" tabindex="-1"></p><p class="ct-small ct-muted">Your rating is saved when you tap it. No name, and none of your numbers. <a class="ct-link" href="/docs/privacy">Privacy</a></p></form></div></section>`;

// What Casper offers on a page that isn’t about one app.
const ASKS = ["What has Russel built so far?", "Big EMI or small EMI?", "Is my phone listening to me?"];

// What a page is, in the form search engines and AI answers read (schema.org). It only ever repeats what the page says.
const BY = { "@type": "Person", name: "Russel Nickson" };
const facts = (o) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...o }).replaceAll("<", "\\u003c")}</script>\n`;
// The way back, at the top of every inner page. The same steps, in schema.org form, go to search engines.
const crumbs = (steps) => steps ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${steps.map(([name, path], i) => `<li>${i === steps.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${path}">${esc(name)}</a>`}</li>`).join("")}</ol></nav>` : "";
const trail = (steps) => facts({ "@type": "BreadcrumbList", itemListElement: steps.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path}` })) });
// Pages for people who build, kept out of search engines: they'd compete with the pages a visitor is looking for.
const quiet = (path) => path.startsWith("/dev") || site.quiet.includes(path);

// Tells search engines the name to show for the site. They read it from the home page only.
const NAMED = facts({ "@type": "WebSite", name: site.name, alternateName: [`${site.name} by Russel Nickson`, "russel.in"], url: `${site.url}/`, description: site.line, inLanguage: "en-GB", author: BY });

// Every page but the home page opens in the same dark room, then turns to paper for reading. His light is part of the picture.
const opening = (title, lead, before = "") => `<div class="open ct" data-theme="night"><div class="set" aria-hidden="true"></div><div class="w">{{crumbs}}${before}<h1 class="ct-display">${title}</h1><p class="ct-lead">${lead}</p></div></div>`;
// The 3D studio. src/studio.js brings it to life.
const STUDIO = `<div class="set" role="img" aria-label="A dark studio at night: a desk with two screens, a chair left turned, and a city outside the window. Casper, a small ghost in headphones, floats by and lights the room."><picture><source media="(max-width:820px)" srcset="/room/phone-lit.webp"><img src="/room/wide-lit.webp" srcset="/room/wide-lit.webp 1x, /room/wide-lit-2x.webp 2x" fetchpriority="high" alt=""></picture><canvas aria-hidden="true"></canvas></div>`;

const pages = [];
function page(path, { title, description, theme = "day", script, image = "/og.jpg", index = "yes", dock = "yes", alt = `${site.name}: a dark studio at night, lit by Casper, a small ghost in headphones.`, know = "", steps }, body, asks = ASKS) {
  if (steps) { steps = [["Home", "/"], ...steps]; know += trail(steps); }
  const here = ([, href]) => (path === href || (href.length > 3 && path.startsWith(href.replace(/\/$/, "") + "/")) ? ' aria-current="page"' : "");
  const html = `<!DOCTYPE html>
<html lang="en-GB" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${index === "no" || quiet(path) ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site.url}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.url}${path}"><meta property="og:locale" content="en_GB"><meta property="og:image" content="${site.url}${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(alt)}"><meta name="twitter:card" content="summary_large_image">
${path === "/" ? NAMED : ""}${know}<meta name="theme-color" content="#07090e"><link rel="icon" href="/mark.svg"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/site.webmanifest">${body.includes('class="open') || body.includes("{{open}}") ? '<link rel="preload" as="image" href="/room/band-phone.webp" media="(max-width:820px)" fetchpriority="high"><link rel="preload" as="image" href="/room/band.webp" media="(min-width:821px)" fetchpriority="high">' : ""}<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style><script type="module" src="/from.js"></script><script type="module" src="/casper.js"></script>${script ? `<script type="module" src="${script}"></script>` : ""}</head>
<body class="ct" data-theme="${theme}"${dock === "no" ? ' data-casper="no"' : ""} data-asks="${esc(JSON.stringify(asks))}"><a class="skip" href="#main">Skip to the page</a>
<div class="w site-head"><header class="ct-header" data-theme="night"><a href="/" aria-label="${site.name}, home">${svg("word-tinker")}</a><nav aria-label="Main">${site.nav.map((n) => `<a href="${n[1]}"${here(n)}>${n[0]}</a>`).join("")}</nav></header></div>
<div id="main">${fill(body).replace("{{crumbs}}", () => crumbs(steps)).trim()}</div>
<div class="ct site-foot" data-theme="night"><div class="w"><footer class="ct-footer"><div><a href="/" aria-label="${site.url.split("//")[1]}, home">${svg("word-address")}</a><p class="ct-small ct-muted">${site.close}</p></div><ul>${site.nav.map((n) => `<li><a href="${n[1]}">${n[0]}</a></li>`).join("")}<li><a href="/docs/privacy">Privacy</a></li><li><a href="${site.repo}">GitHub</a></li></ul></footer></div></div>
</body></html>
`;
  put(path.endsWith("/") ? `${path}index.html` : `${path}.html`, html);
  if (index !== "no") pages.push(path);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
cpSync("src/assets/fonts", `${OUT}/fonts`, { recursive: true });
for (const f of ["mark.svg", "og.jpg", "og-loan.png", "og-casper.jpg", "icon-180.png", "icon-512.png", "mail.jpg", "mail-word.png"]) cpSync(`src/assets/${f}`, `${OUT}/${f}`);
for (const f of ["style.css", "find.js", "send.js", "paper.js", "pdf.js", "report-parts.js", "feedback.js", "from.js", "studio.js", "console.js", "_headers", "_redirects"]) cpSync(`src/${f}`, `${OUT}/${f}`);
// The 3D studio: the bundle and its still pictures (scripts/room.mjs).
mkdirSync(`${OUT}/room`);
for (const f of ["wide-lit", "wide-lit-2x", "phone-lit", "band", "band-phone"]) cpSync(`src/room/${f}.webp`, `${OUT}/room/${f}.webp`);
cpSync("src/room/room.min.js", `${OUT}/room/room.js`);

const id = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const curl = (t) => t.replace(/(?<=\w)(?:'|&#39;)(?=\w)/g, "\u2019");
const plain = (md) => md.replace(/```[\s\S]*?```/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\|[ |:-]+\|$/gm, "").replace(/[`*|#]/g, " ").replace(/\s+/g, " ").trim();
const html = (md) => curl(marked.parse(md).replace(/<code>\{\{/g, "<code>&#123;&#123;")) // {{names}} in code stay as written
 
  .replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="${id(t.replace(/<[^>]+>|&[a-z#0-9]+;/g, ""))}">${t}</h2>`)
  .replace(/href="(?:\.\.\/)*src\/apps\/([a-z0-9-]+)\/(docs|help|dev)\.md(#[^"]*)?"/g, (_, s, k, h = "") => `href="/${k}/${s}${h}"`)
  .replace(/href="([a-z0-9-]+)\.md(#[^"]*)?"/g, (_, s, h = "") => `href="${Object.values(site.docs).flat().includes(s) ? `/docs/${s}${h}` : `${site.repo}/blob/main/docs/${s}.md${h}`}"`)
  .replace(/<table>/g, '<div class="tbl" tabindex="0" role="region" aria-label="Table"><table>').replace(/<\/table>/g, "</table></div>").replace(/<pre>/g, '<pre tabindex="0">');
// A Markdown page is "# title", a one-line summary, then the rest. A line that ends in <!-- admin --> is for whoever runs the site: it stays on GitHub and isn't shown here.
const md = (file) => { const [, title, lead, rest] = curl(read(file, "utf8").replace(/^.*<!-- admin -->\n/gm, "")).match(/^# (.+)\n\n(.+)\n\n([\s\S]*)$/); return { file, title, lead, rest }; };
const sections = (rest) => rest.split(/^## /m).slice(1).map((s) => [s.slice(0, s.indexOf("\n")).trim(), s.slice(s.indexOf("\n")).trim()]);

// Apps: every folder in src/apps. Its docs.md, help.md and dev.md become /docs/<app>, /help/<app> and /dev/<app>.
const apps = readdirSync("src/apps").map((slug) => ({ slug, ...JSON.parse(read(`src/apps/${slug}/app.json`, "utf8")), docs: md(`src/apps/${slug}/docs.md`), help: md(`src/apps/${slug}/help.md`), dev: md(`src/apps/${slug}/dev.md`) })).sort((a, b) => a.order - b.order);
const SOURCE = ["index.html", "card.html", "app.json", "voice.md", "notes.json", "tests.json", "docs.md", "help.md", "dev.md"];

const rows = (list) => `<ul class="rows">${list.map(([href, name, line]) => `<li><a href="${href}"><b>${esc(name)}</b><span>${esc(line)}</span></a></li>`).join("")}</ul>`;
const qa = (rest) => sections(rest).map(([q, a]) => `<details><summary>${esc(q)}</summary><div id="${id(q)}">${html(a)}</div></details>`).join("");
const words = (md) => curl(plain(md.replace(/^- /gm, "")));
const faq = (rest) => facts({ "@type": "FAQPage", mainEntity: sections(rest).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: words(a) } })) });
const article = (d, path) => facts({ "@type": "TechArticle", headline: d.title, description: d.lead, url: `${site.url}${path}`, inLanguage: "en-GB", author: BY, isPartOf: { "@type": "WebSite", name: site.name, url: `${site.url}/` } });
const github = (file) => `<p class="end"><a class="ct-link lk" href="${site.repo}/blob/main/${file}">See this page on GitHub</a></p>`;
const tabs = (a, on) => `<nav class="tabs" aria-label="${esc(a.name)}"><a href="/${a.slug}/">Open ${esc(a.name)}</a>${[["docs", "How it works"], ["help", "Help"], ["dev", "Dev"]].map(([k, n]) => `<a href="/${k}/${a.slug}"${k === on ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
const askMe = (text) => `<h2 class="ct-heading">Still stuck?</h2><p class="ct-lead">Say what you were trying to do, and what looked wrong. It opens WhatsApp, so Russel will see your number.</p><div class="pair"><a class="ct-btn" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${svg("whatsapp")}Message Russel</a><a class="ct-btn quiet" href="${site.repo}/issues">Report a bug on GitHub</a></div>`;
const find = `<div class="find" hidden><label for="find">Find something</label><input id="find" type="search" autocomplete="off"><p class="ct-small" id="find-n" role="status"></p><ul class="rows" id="find-r"></ul></div>`;

const HUB = { docs: ["Docs", "/docs/"], help: ["Help", "/help"], dev: ["Dev", "/dev"] };
for (const a of apps) {
  const { meta, body } = parse(read(`src/apps/${a.slug}/index.html`, "utf8"));
  meta.know = facts({ "@type": "WebApplication", name: a.name, url: `${site.url}/${a.slug}/`, description: meta.description, applicationCategory: a.category, operatingSystem: "Any", browserRequirements: "Needs JavaScript", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }, inLanguage: "en-GB", image: `${site.url}${meta.image || "/og.jpg"}`, author: BY });
  meta.steps = [[a.name, `/${a.slug}/`]];
  page(`/${a.slug}/`, meta, body.replace("{{feedback}}", () => rate(a)), a.asks);
  for (const f of readdirSync(`src/apps/${a.slug}`)) if (!SOURCE.includes(f)) cpSync(`src/apps/${a.slug}/${f}`, `${OUT}/${a.slug}/${f}`);
  for (const k of ["docs", "help", "dev"]) {
    const d = a[k];
    const inside = k === "help" ? qa(d.rest) + askMe(`Hi Russel, I have a question about ${a.name}.`) : `<div class="md">${html(d.rest)}</div>${github(d.file)}`;
    const path = `/${k}/${a.slug}`, app = { image: read(`src/apps/${a.slug}/index.html`, "utf8").match(/^image: (.+)$/m)?.[1], alt: read(`src/apps/${a.slug}/index.html`, "utf8").match(/^alt: (.+)$/m)?.[1] };
    const know = k === "help" ? faq(d.rest) : k === "docs" ? article(d, path) : "", steps = [HUB[k], [a.name, path]];
    page(path, { title: `${d.title}, ${site.name}`, description: d.lead, know, steps, ...app }, `<main>${opening(esc(d.title), esc(d.lead), tabs(a, k))}<div class="w page${k === "help" ? " qa" : ""}">${inside}</div></main>`, a.asks);
  }
}

// The site's own docs, then the three hubs. Hubs list the apps themselves, so a new app needs no edit here.
// Which ones, and under which heading, is in src/site.json. The rest of docs/ is for whoever runs the site, and stays on GitHub.
const docs = Object.values(site.docs).flat().map((slug) => ({ slug, ...md(`docs/${slug}.md`) }));
// docs/data.md has one row for each app, from "data" in its app.json.
const held = `| App | What it keeps | What leaves your device |\n| --- | --- | --- |\n${apps.map((a) => `| ${a.name} | ${a.data.keeps} | ${a.data.sends} |`).join("\n")}`;
for (const d of docs) d.rest = d.rest.replace("<!-- apps -->", () => held);
for (const d of docs) page(`/docs/${d.slug}`, { title: `${d.title}, ${site.name}`, description: d.lead, know: article(d, `/docs/${d.slug}`), steps: [HUB.docs, [d.title, `/docs/${d.slug}`]] }, `<main>${opening(esc(d.title), esc(d.lead))}<div class="w page"><div class="md">${html(d.rest)}</div>${github(d.file)}</div></main>`);
const general = md("src/help.md");
// One part of a hub: its heading on the left, what's in it on the right.
const group = (name, inner) => `<section class="grp"><h2 class="ct-title">${esc(name)}</h2><div>${inner}</div></section>`;
const hub = { find, apps: (k) => rows(apps.map((a) => [`/${k}/${a.slug}`, a.name, a[k].lead])), docs: Object.entries(site.docs).map(([name, list]) => group(name, rows(docs.filter((d) => list.includes(d.slug)).map((d) => [`/docs/${d.slug}`, d.title, d.lead])))).join(""),
  // Help opens with each app's first questions, so most people are one tap from the answer.
  questions: apps.map((a) => { const all = sections(a.help.rest); return group(a.name, `<ul class="rows qs">${all.slice(0, 4).map(([q]) => `<li><a href="/help/${a.slug}#${id(q)}"><b>${esc(q)}</b></a></li>`).join("")}</ul><p><a class="ct-link lk" href="/help/${a.slug}">All ${all.length} answers about ${esc(a.name)}</a></p>`); }).join(""), help: qa(general.rest), ask: askMe("Hi Russel, I have a question about something on russel.in.") };
const shelf = `<ul class="shelf">${apps.map((a) => `<li><a href="/${a.slug}/"><div><h3 class="ct-heading">${esc(a.name)}</h3><p>${esc(a.line)}</p><span class="tap ct-link">Open it</span></div>${fill(read(`src/apps/${a.slug}/card.html`, "utf8").trim())}</a></li>`).join("")}</ul>`;
for (const [file, path] of [["index", "/"], ["docs", "/docs/"], ["dev", "/dev"], ["help", "/help"], ["404", "/404"], ["console", "/console"]]) {
  const { meta, body } = parse(read(`src/pages/${file}.html`, "utf8"));
  const own = Object.values(HUB).find(([, p]) => p === path);
  if (own) meta.steps = [own];
  if (path === "/help") meta.know = faq(general.rest);
  if (path === "/") meta.know = facts({ "@type": "ItemList", name: "Apps", itemListElement: apps.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.name, url: `${site.url}/${a.slug}/` })) });
  page(path, meta, body.replace("{{shelf}}", () => shelf).replace("{{find}}", () => hub.find).replace(/\{\{apps (docs|help|dev)\}\}/, (_, k) => hub.apps(k)).replace("{{docs}}", () => hub.docs).replace("{{questions}}", () => hub.questions).replace("{{help}}", () => hub.help).replace("{{ask}}", () => hub.ask));
}

// Every section of every page: the find box reads find.json, and Casper reads functions/lib/know.js.
const all = [...apps.flatMap((a) => ["docs", "help", "dev"].map((k) => ({ app: a.name, kind: k, path: `/${k}/${a.slug}`, ...a[k] }))), { app: "", kind: "help", path: "/help", ...general }, ...docs.map((d) => ({ app: "", kind: "docs", path: `/docs/${d.slug}`, ...d }))];
const parts = all.flatMap((d) => sections(d.rest).map(([title, text]) => ({ app: d.app, kind: d.kind, path: d.path, page: d.title, title, text: plain(text) })));
put("find.json", JSON.stringify([...apps.map((a) => ({ t: a.name, p: "App", u: `/${a.slug}/`, x: a.line })), ...parts.map((p) => ({ t: p.title, p: p.page, u: `${p.path}#${id(p.title)}`, x: p.text }))]));
const know = parts.filter((p) => p.kind !== "dev" && !/\/(changelog|decisions)$/.test(p.path)).map(({ app, path, page, title, text }) => ({ app, url: `${path}#${id(title)}`, source: page, title, text: text.slice(0, 1200) }));
mkdirSync("functions/lib", { recursive: true });
writeFileSync("functions/lib/know.js", `// Written by scripts/build.mjs from the docs and help pages. Don't edit it here.
// NOTES, VOICE and TESTS are the first set. Once the console has been opened, the database has the current ones.
export const NOTES = ${curl(read("src/apps/casper/notes.json", "utf8").trim())};
export const VOICE = ${JSON.stringify(read("src/apps/casper/voice.md", "utf8").trim())};
export const TESTS = ${read("src/apps/casper/tests.json", "utf8").trim()};
export const APPS = ${JSON.stringify(apps.map((a) => `- ${a.name} (/${a.slug}/): ${a.line}`).join("\n"))};
export const PARTS = ${JSON.stringify(know, null, 1)};
`);

// Apps with a report.js can email it: functions/api/email.js looks them up here.
const senders = apps.filter((a) => existsSync(`src/apps/${a.slug}/report.js`));
writeFileSync("functions/lib/reports.js", `// Written by scripts/build.mjs. Don't edit it here.
${senders.map((a, i) => `import * as a${i} from "../../src/apps/${a.slug}/report.js";`).join("\n")}
export const REPORTS = { ${senders.map((a, i) => `"${a.slug}": a${i}`).join(", ")} };
`);

// What each app's rating box offers: functions/api/feedback.js accepts nothing else.
writeFileSync("functions/lib/asks.js", `// Written by scripts/build.mjs from each app.json. Don't edit it here.\nexport const ASKS = ${JSON.stringify(Object.fromEntries(apps.map((a) => [a.slug, a.feedback])), null, 1)};\n// The pages functions/api/from.js counts visits to.\nexport const PAGES = ${JSON.stringify(pages)};\n`);

// Casper is drawn once. His script carries the drawing, and the pages he may link to.
put("casper.js", read("src/casper.js", "utf8").replace('"{{casper}}"', () => JSON.stringify(svg("casper"))).replace('"{{send}}"', () => JSON.stringify(svg("send"))).replace('"{{pages}}"', () => JSON.stringify(pages)));

put("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
// The same pages in plain text, for AI tools that look for it (llmstxt.org). Nothing in it that isn't on a page.
put("llms.txt", `# ${site.name}\n\n> ${site.line}. Small, free web apps with no sign-up, at ${site.url.split("//")[1]}.\n\n## Apps\n\n${apps.map((a) => `- [${a.name}](${site.url}/${a.slug}/): ${a.line} [How it works](${site.url}/docs/${a.slug}). [Help](${site.url}/help/${a.slug}).`).join("\n")}\n\n## The site\n\n${docs.filter((d) => !quiet(`/docs/${d.slug}`)).map((d) => `- [${d.title}](${site.url}/docs/${d.slug}): ${d.lead}`).join("\n")}\n- [Source code](${site.repo})\n${[...apps.map((a) => a.help), general].map((h) => `\n## ${h.title}\n\n${sections(h.rest).map(([q, a]) => `### ${q}\n\n${words(a)}`).join("\n\n")}\n`).join("")}`);
put("site.webmanifest", JSON.stringify({ name: site.name, short_name: site.name, description: site.line, start_url: "/", display: "standalone", background_color: "#07090e", theme_color: "#07090e", icons: [180, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })) }) + "\n");
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !quiet(p)).map((p) => `<url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);

// version.json names this exact build, so the live check can tell when it is the one being served.
// Every script and stylesheet carries that name too. Browsers keep files for hours, and an old script on a new page breaks it.
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : join(d, e.name)));
const hash = createHash("sha256");
for (const f of walk(OUT).sort()) hash.update(relative(OUT, f)).update(read(f));
const build = hash.digest("hex").slice(0, 12);
for (const f of walk(OUT)) {
  if (f.endsWith(".js")) writeFileSync(f, read(f, "utf8").replace(/((?:from|import)\s*\(?\s*)(["'])(\.{1,2}\/[^"']+\.js)\2/g, `$1$2$3?v=${build}$2`));
  if (f.endsWith(".html")) writeFileSync(f, read(f, "utf8").replace(/(<script[^>]* src="\/[^"?]+\.js|<link rel="stylesheet" href="\/[^"?]+\.css)"/g, `$1?v=${build}"`));
}
put("version.json", JSON.stringify({ build }) + "\n");
console.log(`Built ${pages.length} pages.`);
