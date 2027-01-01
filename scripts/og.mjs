// Draws the two pictures shown when a page is shared. Run by hand after changing the design: node scripts/og.mjs
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const css = readFileSync("src/style.css", "utf8").replaceAll("url(/fonts/", `url(file://${process.cwd()}/src/assets/fonts/`).replaceAll("url(fonts/", `url(file://${process.cwd()}/src/assets/fonts/`);
const robot = readFileSync("src/assets/robot.svg", "utf8");
const b = await chromium.launch();
for (const [file, title, line] of [["og", readFileSync("src/assets/word-tinker-2.svg", "utf8"), JSON.parse(readFileSync("src/site.json", "utf8")).line], ["og-loan", "Loan<br>check", "See where your EMI has gone."]]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  writeFileSync("/tmp/og.html", `<meta charset="utf-8"><style>${css}body{width:1200px;height:630px;overflow:hidden;position:relative}svg{position:absolute;right:-40px;top:-30px;width:760px}div{position:absolute;left:72px;bottom:72px;z-index:1}h1{font-size:132px;line-height:.98;letter-spacing:-.055em;font-weight:600}h1 svg{position:static;width:auto;height:262px!important;margin-left:-3px}p{font-size:32px;line-height:1.35;margin-top:26px!important;max-width:13em;text-wrap:balance}</style><body class="ct" data-theme="night">${robot}<div><h1>${title}</h1><p>${line}</p></div>`);
  await p.goto("file:///tmp/og.html"); await p.waitForTimeout(300);
  await p.screenshot({ path: `src/assets/${file}.png` });
}
// The wordmark and the robot in an emailed report. Email apps don't show SVG. The robot fades into the night above it.
const word = readFileSync("src/assets/word-tinker.svg", "utf8");
for (const [file, w, h, body] of [["mail-word", 320, 64, word], ["mail", 1200, 560, `${robot}<i></i>`]]) {
  const m = await b.newPage({ viewport: { width: w, height: h } });
  writeFileSync("/tmp/og.html", `<meta charset="utf-8"><style>${css}body{width:${w}px;height:${h}px;overflow:hidden;position:relative}svg{position:absolute;left:250px;top:-36px;width:700px;overflow:visible}svg.ct-word{left:0;top:6px;width:252px;height:auto}i{position:absolute;inset:0 0 auto;height:200px;background:linear-gradient(#0f1219,#0f121900)}</style><body class="ct" data-theme="night">${body}`);
  await m.goto("file:///tmp/og.html"); await m.waitForTimeout(300);
  await m.screenshot({ path: `src/assets/${file}.png` });
}
await b.close();
