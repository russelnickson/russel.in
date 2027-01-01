// Starts a new app: npm run new -- rate "Rate check"
// It writes every file an app needs. Each has a TODO, and "npm run check" fails until they're gone.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const [slug, name] = process.argv.slice(2);
const taken = ["api", "docs", "help", "dev", "fonts"];
if (!/^[a-z][a-z0-9-]*$/.test(slug || "") || !name) { console.error('Like this: npm run new -- rate "Rate check"'); process.exit(1); }
if (taken.includes(slug) || existsSync(`src/apps/${slug}`)) { console.error(`/${slug}/ is taken.`); process.exit(1); }
const order = 1 + Math.max(0, ...readdirSync("src/apps").map((a) => JSON.parse(readFileSync(`src/apps/${a}/app.json`, "utf8")).order));
const dir = `src/apps/${slug}`;
const files = {
  [`${dir}/app.json`]: JSON.stringify({ order, name, line: "TODO one line: what someone will know in 30 seconds.", category: "TODO a schema.org type, such as UtilitiesApplication or FinanceApplication", live: name, data: { keeps: "TODO what it saves, where, and how to clear it. Or: Nothing", sends: "TODO what leaves the device, and who gets it. Or: Nothing" }, feedback: { ask: "TODO How clear is it now?", low: ["TODO what might have gone wrong", "Something didn’t work"], high: ["TODO what someone might do next", "Nothing yet, but now I know"] } }, null, 2) + "\n",
  [`${dir}/index.html`]: `<!--\ntitle: ${name}: TODO\ndescription: TODO what it does, who it's for, free and no sign-up.\ntheme: day\nimage: /og.jpg\nscript: /${slug}/app.js\n-->\n<main>{{open}}${name}|TODO one line{{/open}}<div class="w page"><p>TODO</p></div></main>\n{{feedback}}\n<script type="module" src="/feedback.js"></script>\n`,
  [`${dir}/card.html`]: `<div class="dots" aria-hidden="true">{{dots 50}}</div><!-- TODO the picture on the home page -->\n`,
  [`${dir}/app.js`]: `// The screen. The sums go in their own file.\nimport { answer } from "./sums.js";\nconsole.info(answer());\n`,
  [`${dir}/sums.js`]: `// The sums. Nothing here touches the page.\nexport const answer = () => 42;\n`,
  [`${dir}/docs.md`]: `# How ${name} works\n\nTODO one line.\n\n## What you put in\n\nTODO\n\n## The sums\n\nTODO\n\n## Where it can be wrong\n\nTODO\n`,
  [`${dir}/help.md`]: `# Help with ${name}\n\nTODO one line.\n\n## TODO a question, in the words people use?\n\nTODO a short answer.\n`,
  [`${dir}/dev.md`]: `# ${name}, for developers\n\nTODO one line.\n\n## Files\n\nTODO\n\n## What runs where\n\nTODO\n`,
  [`tests/${slug}.test.mjs`]: `import test from "node:test";\nimport assert from "node:assert/strict";\nimport { answer } from "../src/apps/${slug}/sums.js";\n\n// TODO compare with a second method, written separately.\ntest("the sums", () => assert.equal(answer(), 42));\n`,
  [`tests/${slug}.spec.mjs`]: `import { test, expect } from "./base.mjs";\n\n// TODO use it the way a person would. Fit, contrast and links are tested for every page already.\ntest("${name} opens", async ({ page }) => {\n  await page.goto("/${slug}/");\n  await expect(page.locator("h1")).toHaveText("${name}");\n});\n`,
};
mkdirSync(dir, { recursive: true });
for (const [f, t] of Object.entries(files)) { writeFileSync(f, t); console.log(f); }
console.log("\nNext: docs/adding-an-app.md");
