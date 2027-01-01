import { test, expect } from "./base.mjs";

// The only tests that run the 3D studio. It's drawn by the processor here, so it's slow. Everywhere else 3D is off (playwright.config.mjs),
// and the home page shows its still picture, as it does in a browser that can't draw it.
test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

test("the studio comes alive, and pressing him opens his chat", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".set.live")).toBeVisible({ timeout: 20000 });
  const at = await page.evaluate(() => { const set = document.querySelector(".set"), c = set.querySelector("canvas").getBoundingClientRect(), R = set.room; R.play(false); R.aim(.6, 1.4); R.S.by = R.S.t + 1e6; for (let i = 0; i < 200; i++) R.step(1 / 30); R.draw(); for (let y = .1; y < .9; y += .03) for (let x = .02; x < 1; x += .02) if (R.over(x, y) && R.over(x, y + .05)) return [c.x + x * c.width, c.y + (y + .03) * c.height]; });
  await page.mouse.click(...at);
  await expect(page.getByRole("dialog", { name: "Casper" })).toBeVisible();
});
