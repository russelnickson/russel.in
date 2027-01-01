// Is the site serving this exact version, and is every app well? Run by .github/workflows/live.yml, or by hand:
// node scripts/live.mjs [address]
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
const base = (process.argv[2] || "https://russel.in").replace(/\/$/, "");
const get = async (p) => { const r = await fetch(base + p, { signal: AbortSignal.timeout(15000) }); return { status: r.status, text: await r.text() }; };
const want = readFileSync("public/version.json", "utf8").trim();
const apps = readdirSync("src/apps").map((slug) => ({ slug, ...JSON.parse(readFileSync(`src/apps/${slug}/app.json`, "utf8")) }));
const wrong = [];

let current = false;
for (let i = 0; i < 20 && !current; i++) {
  if (i) await new Promise((r) => setTimeout(r, 20000));
  current = (await get(`/version.json?${Date.now()}`).catch(() => ({}))).text?.trim() === want;
}
if (!current) wrong.push("the latest version isn't the one being served");
else {
  // Just after a release some of Cloudflare's servers are a few seconds behind, so a wrong answer gets three more looks over a minute.
  const see = async (path, says) => {
    for (let i = 0, r; i < 4; i++) {
      if (i) await new Promise((ok) => setTimeout(ok, 20000));
      r = await get(path).catch((e) => ({ status: e.name, text: "" }));
      if (r.status === 200 && r.text.includes(says)) return;
      if (i === 3) wrong.push(`${path} is wrong (${r.status})`);
    }
  };
  await Promise.all([["/", "Built so far"], ["/find.json", "{"], ["/llms.txt", "## Apps"], ["/sitemap.xml", "<loc>"], ["/robots.txt", "Sitemap:"], ["/api/email", '"ok":'], ["/api/console", '"in":false'], ["/api/from", '"ok":true'], ["/api/feedback", '"ok":true'],
    ...apps.flatMap((a) => [[`/${a.slug}/`, a.live], ...["docs", "help", "dev"].map((k) => [`/${k}/${a.slug}`, a.name]), ...(a.api ? [[a.api, '"ok":true']] : [])])].map((s) => see(...s)));
}
console.log(wrong.join("\n") || `All well: ${apps.length} apps.`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `fail=${wrong.join("; ")}\n`);
else if (wrong.length) process.exit(1);
