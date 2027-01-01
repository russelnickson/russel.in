import { readdirSync } from "node:fs";
import { test, expect, axe, overflow } from "./base.mjs";

// Every app's feedback box, so a new app is covered from its first day.
for (const app of readdirSync("src/apps"))
  test(`${app}: rate it, say why, and it's saved as one answer`, async ({ page }) => {
    await page.goto(`/${app}/`);
    if (app === "casper") { await expect(page.locator("#fb")).toBeHidden(); await page.fill("#q", "Hello"); await page.click(".cs-go"); }
    const box = page.locator("#fb"), sent = [];
    page.on("request", (r) => { if (r.url().endsWith("/api/feedback")) sent.push(r.postDataJSON()); });
    await box.getByRole("radio", { name: "Still dark" }).check();
    await expect(box.getByRole("status")).toContainText("saved");
    await expect(box.getByText("What\u2019s still dark?")).toBeVisible();
    await box.getByRole("radio", { name: "Bright as day" }).check();
    await expect(box.getByText("What\u2019s still dark?")).toBeHidden();
    await box.locator("[data-when=high] label").first().click();
    await box.getByRole("textbox").fill("Nice");
    expect(await axe(page)).toEqual([]);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await box.getByRole("button", { name: "Send" }).click();
    await expect(box.getByRole("status")).toContainText("what to build next");
    expect(sent.map((s) => s.score)).toEqual([1, 5, 5]);
    expect(new Set(sent.map((s) => s.id)).size).toBe(1);
    expect(Object.keys(sent[2]).sort()).toEqual(["app", "id", "note", "pick", "score"]);
  });

test("if it can't be saved, it says so", async ({ page }) => {
  await page.route("**/api/feedback", (r) => r.fulfill({ status: 503, json: {} }));
  await page.goto("/loan/");
  await page.locator("#fb").getByRole("radio", { name: "Clear", exact: true }).check();
  await expect(page.locator("#fb").getByRole("status")).toContainText("didn\u2019t save");
});
