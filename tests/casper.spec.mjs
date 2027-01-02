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
  await expect(page.getByRole("button", { name: "Ask", exact: true })).toBeVisible();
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
  await expect(panel.getByRole("button", { name: "Ask", exact: true })).toBeVisible();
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
  await expect(page.locator(".cs-dock")).toHaveClass(/away/); // the big one is in the studio
  await page.locator(".later").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.locator(".cs-dock")).not.toHaveClass(/away/);
  await page.getByRole("button", { name: "Ask Casper" }).click();
  await expect(page.getByRole("dialog", { name: "Casper" })).toBeVisible();
});

test("a question typed in the studio opens his chat with the answer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // He is in the first picture, so someone who scrolls at once has still met him.
  expect(await page.locator(".set img").evaluate((i) => i.currentSrc)).toMatch(/-lit(-2x)?\.webp$/);
  expect(await axe(page)).toEqual([]);
  await page.getByRole("textbox", { name: "Ask Casper" }).fill("How is Loan check built?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Casper" }).locator(".msg.casper")).toContainText("pretend answer to: How is Loan check built?");
});

test("the small one is whole, never cut by the edge", async ({ page }) => {
  await page.goto("/help");
  await page.locator(".site-foot").scrollIntoViewIfNeeded();
  await expect(page.locator(".cs-dock")).not.toHaveClass(/away/);
  await page.waitForTimeout(700);
  const box = await page.locator(".cs-btn svg").boundingBox(), { width, height } = page.viewportSize();
  expect(box.y + box.height).toBeLessThanOrEqual(height);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
});

test("you can stop a long answer, keep what arrived, and ask the next thing", async ({ page }) => {
  await page.goto("/casper/");
  await page.fill("#q", "be slow");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.casper")).toContainText("One slow");
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("button", { name: "Ask", exact: true })).toBeDisabled();
  await expect(page.locator(".msg.casper")).not.toContainText("some more");
  await page.locator(".next .chip").first().click();
  await expect(page.locator(".msg.casper").last()).toContainText("pretend answer");
});

test("his panel closes with the x, a tap outside, and a pull down on a phone", async ({ page, isMobile }) => {
  await page.goto("/help");
  const panel = page.getByRole("dialog", { name: "Casper" }), open = () => page.getByRole("button", { name: "Ask Casper" }).click();
  await open();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toBeHidden();
  if (!isMobile) return;
  await open();
  await expect(page.locator("#q")).not.toBeFocused(); // or the keyboard would cover the suggestions
  await page.mouse.click(160, 20);
  await expect(panel).toBeHidden();
  await open();
  await page.waitForTimeout(500);
  const top = await panel.boundingBox();
  await page.mouse.move(top.x + 150, top.y + 12); await page.mouse.down(); await page.mouse.move(top.x + 150, top.y + 160, { steps: 4 }); await page.mouse.up();
  await expect(panel).toBeHidden();
});

test("with a phone keyboard up, the box you type in shows and nothing overlaps", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  // The browser here has no keyboard, so the visible part of the page is made shorter, the way a phone does it.
  await page.addInitScript(() => { const d = Object.getOwnPropertyDescriptor(VisualViewport.prototype, "height"); window.kb = 0; Object.defineProperty(VisualViewport.prototype, "height", { get() { return d.get.call(this) - window.kb; } }); });
  await page.goto("/help");
  await page.getByRole("button", { name: "Ask Casper" }).click();
  await page.evaluate(() => visualViewport.dispatchEvent(new Event("resize")));
  await page.locator("#q").tap();
  await page.evaluate(() => { window.kb = Math.round(innerHeight * .46); visualViewport.dispatchEvent(new Event("resize")); });
  const panel = page.locator(".cs-panel"), seen = await page.evaluate(() => visualViewport.height);
  await expect(panel).toHaveClass(/typing/);
  const good = async () => {
    const box = await page.locator(".say2").boundingBox(), view = await page.locator(".cs-view").boundingBox(), top = await page.locator(".cs-top").boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(seen);
    expect(view.y + view.height).toBeLessThanOrEqual(box.y);
    expect(view.y).toBeGreaterThanOrEqual(top.y + top.height - 1);
    expect(view.height).toBeGreaterThan(90);
  };
  await good();
  await page.fill("#q", "Big EMI or small EMI?"); await page.keyboard.press("Enter");
  await expect(page.locator(".msg.casper")).toContainText("pretend answer");
  await good();
});

test("after a tap there is no ring round him, and with the keyboard there is", async ({ page }) => {
  await page.goto("/help");
  const btn = page.locator(".cs-btn"), ring = () => btn.evaluate((b) => getComputedStyle(b).outlineStyle);
  await page.locator(".site-foot").scrollIntoViewIfNeeded();
  await btn.click();
  await page.fill("#q", "hello"); // typing is what makes a phone draw the ring afterwards
  await page.locator(".cs-panel").getByRole("button", { name: "Close" }).click();
  await expect(btn).toBeFocused();
  expect(await ring()).toBe("none");
  await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab");
  await expect(btn).toBeFocused();
  expect(await ring()).toBe("solid");
});
