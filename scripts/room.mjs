// The 3D studio on the home page (src/room/room.js, drawn with three.js).
//   npm run room            bundles it to src/room/room.min.js, then takes the still pictures shown before it loads and where it can't run
//   npm run room -- check   only says whether the bundle matches the source. CI runs this through "npm run check"
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const bundle = async (contents, format = "esm") => (await build({ stdin: { contents, resolveDir: "src/room" }, bundle: true, minify: true, format, legalComments: "eof", write: false })).outputFiles[0].text;
const live = await bundle('export { room } from "./room.js";');
if (process.argv[2] === "check") {
  if (readFileSync("src/room/room.min.js", "utf8") !== live) { console.error("src/room/room.min.js is out of date. Run: npm run room"); process.exit(1); }
  process.exit(0);
}
writeFileSync("src/room/room.min.js", live);
export const script = await bundle('import { room } from "./room.js"; window.room = room;', "iife");
// A page with only the room on it, and Casper placed where a picture wants him.
export async function stage(browser, width, height, scale = 1, { centre = false, at = [.78, 1.5] } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent('<!DOCTYPE html><style>*{margin:0}body{background:#07090e}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>');
  await page.addScriptTag({ content: script });
  await page.evaluate(([centre, small]) => { window.R = room(document.querySelector("canvas"), { small, centre }); }, [centre, width < 820]);
  const empty = () => page.evaluate(() => { R.S.pos.x = R.S.goal.x = R.S.tail.x = 9; R.step(.01); R.S.intro = 0; R.draw(); });
  const lit = () => page.evaluate(([x, y]) => { const S = R.S; S.pos.set(1, 1.5, .5); S.tail.copy(S.pos); S.by = S.t + 99; R.aim(x, y); for (let i = 0; i < 150; i++) R.step(1 / 30); S.nextBlink = S.t + 9; S.blink = 9; R.step(.2); R.draw(); }, at);
  return { page, empty, lit };
}
// Chrome makes the WebP, so nothing else needs installing.
export async function webp(page, png, quality = .76) {
  const url = await page.evaluate(async ([src, q]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", q); }, [`data:image/png;base64,${png.toString("base64")}`, quality]);
  return Buffer.from(url.split(",")[1], "base64");
}
export const gl = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] };
if (process.argv[1].endsWith("room.mjs")) {
  const { chromium } = await import("@playwright/test"), b = await chromium.launch(gl);
  await Promise.all([["wide", 2080, 760, 1], ["phone", 390, 450, 2]].map(async ([name, w, h, s]) => {
    const { page, empty, lit } = await stage(b, w, h, s, { centre: true });
    for (const [kind, pose] of [["dark", empty], ["lit", lit]]) { await pose(); writeFileSync(`src/room/${name}-${kind}.webp`, await webp(page, await page.screenshot())); }
  }));
  // The quieter pictures behind the title of every other page.
  await Promise.all([["band", 1680, 440, 1, [1.15, 1.45]], ["band-phone", 390, 300, 2, [.95, 1.5]]].map(async ([name, w, h, s, at]) => { const { page, lit } = await stage(b, w, h, s, { at }); await lit(); writeFileSync(`src/room/${name}.webp`, await webp(page, await page.screenshot(), .72)); }));
  await b.close();
}
