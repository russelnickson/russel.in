// Draws the pictures shown when a page is shared, and the two in an emailed report (email apps don't show SVG).
// Run by hand after changing the design, the studio or the wordmark: npm run pictures
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { stage, gl } from "./room.mjs";
const read = (f) => readFileSync(f, "utf8"), b = await chromium.launch(gl);
const css = read("src/style.css").replaceAll("url(/fonts/", `url(data:font/woff2;base64,`).replace(/url\(data:font\/woff2;base64,([a-z-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(`src/assets/fonts/${f}`).toString("base64")})`);
const shot = async (file, w, h, style, body) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>${css}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:#07090e}${style}</style><body class="ct" data-theme="night">${body}`); await p.evaluate(() => document.fonts.ready); writeFileSync(`src/assets/${file}`, await p.screenshot(file.endsWith("jpg") ? { type: "jpeg", quality: 86 } : {})); };
const studio = async (w, h, o) => { const s = await stage(b, w, h, 1, o); await s.lit(); return `data:image/png;base64,${(await s.page.screenshot()).toString("base64")}`; };
const [line, by] = JSON.parse(read("src/site.json")).line.split(" by "), night = "img{position:absolute;inset:0;width:100%;height:100%;max-width:none}.say{position:absolute;left:72px;z-index:1}";
const dots = '<i class="on"></i>'.repeat(75) + "<i></i>".repeat(25);
await Promise.all([
  studio(1200, 630, { at: [.88, 1.5] }).then((src) => shot("og.jpg", 1200, 630, `${night}img{filter:brightness(1.12)}.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,14,.86),rgba(7,9,14,.55) 38%,transparent 56%)}.say{top:190px}.say svg{height:84px;width:auto;margin-bottom:36px}.say p{font-size:31px;line-height:1.35;max-width:13em;color:#e9dccb}.say b{display:block;font-weight:600;color:#fff1dc}`, `<img src="${src}"><div class="shade"></div><div class="say">${read("src/assets/word-tinker.svg")}<p>${line} <b>by ${by}</b></p></div>`)),
  shot("og-loan.png", 1200, 630, `${night}.say{top:72px;bottom:72px;width:560px;display:flex;flex-direction:column}.say svg{height:38px;width:auto;align-self:flex-start}h1{margin-top:auto!important;font-size:92px;line-height:1;letter-spacing:-.045em;font-weight:600}.say p{margin-top:22px!important;font-size:32px;line-height:1.35;color:#e9dccb}.dots{position:absolute;right:72px;top:104px;width:422px;grid-template-columns:repeat(10,1fr);gap:11px}`, `<div class="say">${read("src/assets/word-tinker.svg")}<h1>Loan check</h1><p>See where your EMI has gone.</p></div><div class="dots">${dots}</div>`),
  shot("mail-word.png", 320, 64, "svg.ct-word{position:absolute;left:0;top:6px;width:252px;height:auto}body{background:#0f1219!important}", read("src/assets/word-tinker.svg")),
  studio(1200, 560, { centre: true, at: [.35, 1.5] }).then((src) => shot("mail.jpg", 1200, 560, `${night}body{background:#0f1219!important}i{position:absolute;inset:0;background:linear-gradient(#0f1219,#0f121900 30%)}`, `<img src="${src}"><i></i>`)),
]);
await b.close();
