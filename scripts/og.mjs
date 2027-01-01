// Draws the two pictures shown when a page is shared. Run by hand after changing the design: node scripts/og.mjs
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const css = readFileSync("src/style.css", "utf8").replaceAll("url(/fonts/", `url(file://${process.cwd()}/src/assets/fonts/`).replaceAll("url(fonts/", `url(file://${process.cwd()}/src/assets/fonts/`);
const robot = readFileSync("src/assets/robot.svg", "utf8");
const b = await chromium.launch();
for (const [file, title, line] of [["og", "Curious<br>Techi", "Small things I build to work everyday stuff out."], ["og-loan", "Loan<br>check", "See where your EMI has gone."]]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  writeFileSync("/tmp/og.html", `<meta charset="utf-8"><style>${css}body{width:1200px;height:630px;overflow:hidden;position:relative}svg{position:absolute;right:-40px;top:-30px;width:760px}div{position:absolute;left:72px;bottom:72px;z-index:1}h1{font-size:132px;line-height:.98;letter-spacing:-.055em;font-weight:600}p{font-size:32px;line-height:1.35;margin-top:26px!important;max-width:13em}</style><body class="ct" data-theme="night">${robot}<div><h1>${title}</h1><p>${line}</p></div>`);
  await p.goto("file:///tmp/og.html"); await p.waitForTimeout(300);
  await p.screenshot({ path: `src/assets/${file}.png` });
}
await b.close();
