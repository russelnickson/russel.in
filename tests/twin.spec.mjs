import { test, expect, axe, overflow } from "./base.mjs";

// The model here is the pretend one in scripts/serve.mjs.
test("ask, get an answer, and follow its link", async ({ page }) => {
  await page.goto("/twin/");
  await page.getByRole("button", { name: "Can you see my loan numbers?" }).click();
  await expect(page.locator(".msg.twin")).toContainText("pretend answer to: Can you see my loan numbers?");
  await expect(page.locator("#start")).toBeHidden();
  await page.fill("#q", "<img src=x onerror=alert(1)>");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.twin")).toHaveCount(2);
  await expect(page.locator(".msg img")).toHaveCount(0);
  await expect(page.locator("#go")).toBeEnabled();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(await axe(page)).toEqual([]);
  await page.locator(".msg.twin").last().getByRole("link", { name: "russel.in/loan/" }).click();
  await expect(page).toHaveURL(/\/loan\/$/);
});

test("when the free answers run out, it says so and you can still ask", async ({ page }) => {
  await page.goto("/twin/");
  await page.fill("#q", "be resting");
  await page.click("#go");
  await expect(page.locator(".msg.twin")).toContainText("I’m resting");
  await page.fill("#q", "Hello again");
  await page.click("#go");
  await expect(page.locator(".msg.twin").last()).toContainText("Hello again");
});
