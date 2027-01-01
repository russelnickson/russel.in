import { test, expect, axe, overflow } from "./base.mjs";

// The model here is the pretend one in scripts/serve.mjs.
test("ask, get an answer, and follow its link", async ({ page }) => {
  await page.goto("/casper/");
  await page.getByRole("button", { name: "Who are you, really?" }).click();
  await expect(page.locator(".msg.casper")).toContainText("pretend answer to: Who are you, really?");
  await expect(page.locator(".asks")).toBeHidden();
  await page.fill("#q", "<img src=x onerror=alert(1)>");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.casper")).toHaveCount(2);
  await expect(page.locator(".msg img")).toHaveCount(0);
  await expect(page.locator(".cs-go")).toBeEnabled();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(await axe(page)).toEqual([]);
  await page.locator(".msg.casper").last().getByRole("link", { name: "russel.in/loan/" }).click();
  await expect(page).toHaveURL(/\/loan\/$/);
});

test("when the free answers run out, it says so and you can still ask", async ({ page }) => {
  await page.goto("/casper/");
  await page.fill("#q", "be resting");
  await page.click(".cs-go");
  await expect(page.locator(".msg.casper")).toContainText("I’m resting");
  await page.fill("#q", "Hello again");
  await page.click(".cs-go");
  await expect(page.locator(".msg.casper").last()).toContainText("Hello again");
});

test("he shows where it came from, and a made-up quote loses its marks", async ({ page }) => {
  await page.goto("/casper/");
  await page.fill("#q", "What does flat rate mean?");
  await page.keyboard.press("Enter");
  await expect(page.locator(".from li")).toHaveCount(1);
  await expect(page.locator(".msg sup")).toHaveText("1");
  await expect(page.locator(".msg.casper")).toContainText("He said a quote that is not in my notes.");
});

test("he floats on every page, remembers the chat, and gets out of the way", async ({ page }) => {
  await page.goto("/loan/");
  await page.getByRole("button", { name: "Ask Casper" }).click();
  const panel = page.getByRole("dialog", { name: "Casper" });
  await panel.getByRole("button", { name: "What should I ask my bank?" }).click();
  await expect(panel.locator(".msg.casper")).toContainText("pretend answer");
  await expect(panel.locator(".cs-go")).toBeEnabled();
  expect(await axe(page)).toEqual([]);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.goto("/help");
  await page.getByRole("button", { name: "Ask Casper" }).click();
  await expect(page.locator(".msg")).toHaveCount(2);
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.locator(".msg")).toHaveCount(0);
  await page.goto("/casper/");
  await expect(page.locator(".cs-dock")).toHaveCount(0);
  await expect(page.locator(".msg")).toHaveCount(0);
});

test("the old twin address leads to him", async ({ page }) => {
  await page.goto("/twin/");
  await expect(page).toHaveURL(/\/casper\/$/);
});

test("on the home page his card answers a question, and the small one stays down while it shows", async ({ page }) => {
  await page.goto("/");
  await page.locator(".scene").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.locator(".told-s")).toHaveCSS("opacity", "1");
  await expect(page.locator(".cs-dock")).toHaveClass(/away/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".cs-dock")).not.toHaveClass(/away/);
  await page.getByRole("button", { name: "Ask Casper" }).click();
  await expect(page.getByRole("dialog", { name: "Casper" })).toBeVisible();
});
