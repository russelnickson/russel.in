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
  const see = async (path, says) => { const r = await get(path).catch((e) => ({ status: e.name, text: "" })); if (r.status !== 200 || !r.text.includes(says)) wrong.push(`${path} is wrong (${r.status})`); };
  await see("/", "Built so far");
  await see("/find.json", "{");
  await see("/api/email", '"ok":');
  await see("/api/console", '"in":false');
  await see("/api/from", '"ok":true');
  await see("/api/feedback", '"ok":true');
  for (const a of apps) {
    await see(`/${a.slug}/`, a.live);
    for (const k of ["docs", "help", "dev"]) await see(`/${k}/${a.slug}`, a.name);
    if (a.api) await see(a.api, '"ok":true');
  }
}
console.log(wrong.join("\n") || `All well: ${apps.length} apps.`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `fail=${wrong.join("; ")}\n`);
else if (wrong.length) process.exit(1);
