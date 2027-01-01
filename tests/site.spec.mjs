import { readFileSync, readdirSync } from "node:fs";
import { test, expect, axe, overflow } from "./base.mjs";

// Every page gets these checks, in search engines or not, so a new app is covered from its first day.
const paths = JSON.parse(readFileSync("functions/lib/asks.js", "utf8").match(/export const PAGES = (\[.*?\]);/)[1]);

for (const path of [...paths, "/nowhere"])
  test(`${path} fits, reads well and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const res = await page.goto(path);
    expect(res.status()).toBe(path === "/nowhere" ? 404 : 200);
    await expect(page.locator("h1:visible")).toHaveCount(1);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(await axe(page)).toEqual([]);
  });

test("every app is on the home page, and in Docs, Dev and Help", async ({ page }) => {
  for (const slug of readdirSync("src/apps")) {
    await page.goto("/");
    await expect(page.locator(`.shelf a[href="/${slug}/"]`)).toBeVisible();
    for (const [hub, kind] of [["/docs/", "docs"], ["/dev", "dev"], ["/help", "help"]]) {
      await page.goto(hub);
      await page.locator(`.hub a[href="/${kind}/${slug}"]`).click();
      await expect(page.locator(".tabs [aria-current]")).toBeVisible();
      await expect(page.locator(`.tabs a[href="/${slug}/"]`)).toBeVisible();
    }
  }
});

test("the find box finds an answer and opens it", async ({ page }) => {
  await page.goto("/help");
  await page.fill("#find", "flat rate");
  await expect(page.locator(".hub")).toBeHidden();
  await page.locator("#find-r a", { hasText: "Which loans does it work for?" }).click();
  await expect(page).toHaveURL(/\/help\/loan#which-loans/);
  await expect(page.getByText("It won’t match a loan sold at a")).toBeVisible();
  await page.goto("/docs/");
  await page.fill("#find", "zzzz");
  await expect(page.locator("#find-n")).toContainText("Nothing found");
  await page.fill("#find", "");
  await expect(page.locator(".hub")).toBeVisible();
});

test("an old address still works", async ({ page }) => {
  await page.goto("/docs/how-loan-check-works");
  await expect(page).toHaveURL(/\/docs\/loan$/);
});
