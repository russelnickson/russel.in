import { test, expect } from "./base.mjs";

// The only tests that run the 3D studio, in its own project ("studio" in playwright.config.mjs). Everywhere else 3D is off,
// and the home page shows its still picture, as it does in a browser that can't draw it.
// One after the other: two rooms drawn at once by the processor of a CI machine are too slow for both.
test.describe.configure({ mode: "default" });
test("the studio comes alive, and pressing him opens his chat", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => document.querySelector(".set").room, null, { timeout: 60000 });
  const at = await page.evaluate(() => { const set = document.querySelector(".set"), c = set.querySelector("canvas").getBoundingClientRect(), R = set.room; R.play(false); R.S.dash = -1; R.aim(.6, 1.4); R.S.by = R.S.t + 1e6; for (let i = 0; i < 200; i++) R.step(1 / 30); R.draw(); for (let y = .1; y < .9; y += .03) for (let x = .02; x < 1; x += .02) if (R.over(x, y) && R.over(x, y + .05)) return [c.x + x * c.width, c.y + (y + .03) * c.height]; });
  await page.mouse.click(...at);
  await expect(page.getByRole("dialog", { name: "Casper" })).toBeVisible();
});

test("in the live studio he dashes across and back once, then goes where the mouse is", async ({ page }) => {
  // The room's own clock is moved by hand, so the test doesn't depend on how fast this machine draws.
  await page.addInitScript(() => { const q = []; let t = 0; window.requestAnimationFrame = (f) => q.push(f); performance.now = () => t; window.pass = (ms, n) => { while (n--) { t += ms; q.splice(0).forEach((f) => f(t)); } }; });
  await page.goto("/");
  await page.mouse.move(700, 420);
  await page.evaluate(() => new Promise((done) => { const i = setInterval(() => { if (document.querySelector(".set").room) { clearInterval(i); done(); } else pass(1, 1); }, 20); }));
  const x = () => page.evaluate(() => document.querySelector(".set").room.S.pos.x), start = await x();
  await page.evaluate(() => pass(40, 18));
  expect(await x()).toBeLessThan(start - 1);
  await page.evaluate(() => pass(40, 21));
  expect(await x()).toBeGreaterThan(start - .2);
  expect(await page.evaluate(() => { pass(40, 20); return document.querySelector(".set").room.S.dash; })).toBe(-1);
  expect(await x()).toBeLessThan(start - .3);
});
