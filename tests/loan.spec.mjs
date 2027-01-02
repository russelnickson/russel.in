import { readFileSync } from "node:fs";
import { test, expect, axe, overflow } from "./base.mjs";

test("from the home page to where you stand", async ({ page }) => {
  await page.goto("/");
  await page.locator('.shelf a[href="/loan/"]').click();
  await expect(page).toHaveURL(/\/loan\/$/);
  await expect(page.locator("#head")).toHaveText("Out of every ₹100 you’ve paid so far, ₹75 went to interest.");
  await page.fill("#p", "42 lakh");
  await expect(page.locator("#p-s")).toHaveText("₹42 lakh");
  await page.fill("#k", "0");
  await expect(page.locator("#head")).toContainText("you’ll pay, ₹50 is interest");
  await page.reload();
  await expect(page.locator("#p")).toHaveValue("42,00,000");
  await page.click("#clear");
  await expect(page.locator("#p")).toHaveValue("35,00,000");
});

test("exact numbers, and a loan that never ends", async ({ page }) => {
  await page.goto("/loan/");
  await page.click("#ex summary");
  await page.fill("#e", "36000");
  await page.fill("#o", "3000000");
  await expect(page.locator("#facts")).toContainText("Came off the loan₹5 lakh");
  await expect(page.locator("#facts")).toContainText("Interest paid so far₹16.6 lakh");
  await page.fill("#e", "15000");
  await expect(page.locator("#warn")).toContainText("The loan would never end");
  await expect(page.locator("#do")).toBeHidden();
});

test("what you can do adds up, and goes into the report", async ({ page }) => {
  await page.goto("/loan/");
  await page.check("#c2");
  await expect(page.locator("#resh")).toHaveText("You’d pay ₹6.1 lakh less interest and finish 3 years 9 months sooner.");
  const wa = new URL(await page.locator("#keep [data-send=wa]").getAttribute("href"));
  expect(wa.origin + wa.pathname).toBe("https://wa.me/");
  expect(wa.searchParams.get("text")).toContain("₹6.1 lakh less interest");
  await expect(page.locator("#keep [data-send=wa]")).toContainText("Share via WhatsApp");
  expect(wa.searchParams.get("text")).toContain("and pay one extra EMI every year, I\u2019d pay ₹6.1 lakh less interest");
  expect(wa.searchParams.get("text")).toContain("₹75 of every ₹100 I\u2019ve paid on my loan went to interest.");
});

test("the PDF downloads on a laptop", async ({ page }) => {
  await page.addInitScript(() => { navigator.canShare = undefined; });
  await page.goto("/loan/");
  await page.fill("#p", "78 lakh");
  const [file] = await Promise.all([page.waitForEvent("download"), page.click("#pdf")]);
  expect(file.suggestedFilename()).toBe("my-loan-check.pdf");
  expect(readFileSync(await file.path(), "latin1").slice(0, 8)).toBe("%PDF-1.5");
  await expect(page.locator("#pdf-n")).toContainText("Saved");
});

test("a phone hands WhatsApp the PDF, and a laptop gets a link that opens the report", async ({ page }, info) => {
  await page.addInitScript(() => { navigator.canShare = () => true; navigator.share = async (d) => { window.shared = [d.files[0].name, d.files[0].type, d.text]; }; });
  await page.goto("/loan/");
  await page.fill("#p", "78 lakh"); await page.fill("#r", "11.85"); await page.check("#c2");
  await page.locator("#keep").scrollIntoViewIfNeeded();
  const wa = page.locator("#keep [data-send=wa]"), touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  expect(touch).toBe(info.project.name !== "laptop");
  const how = page.locator("#wa-how");
  await expect(how).toContainText(touch ? "Sends the PDF" : "a link to this report");
  // Three equal rows, one under the other, each with a line that says what will happen.
  const rows = await Promise.all((await page.locator(".act").all()).map((r) => r.boundingBox()));
  expect(rows.length).toBe(3);
  for (const r of rows) { expect(r.x).toBe(rows[0].x); expect(r.width).toBe(rows[0].width); expect(Math.abs(r.height - rows[0].height)).toBeLessThan(3); }
  if (touch) {
    await wa.click();
    await expect.poll(() => page.evaluate(() => window.shared?.slice(0, 2))).toEqual(["my-loan-check.pdf", "application/pdf"]);
    expect(await page.evaluate(() => window.shared[2])).toContain("My one-page report is attached");
    return;
  }
  const link = new URL(await wa.getAttribute("href")).searchParams.get("text").match(/http\S+/)[0], want = await page.locator("#resh").textContent();
  await page.click("#clear");
  await page.goto("/docs/"); await page.goto(link);
  await expect(page.locator("#p")).toHaveValue("78,00,000");
  await expect(page.locator("#resh")).toHaveText(want);
  await expect(page.locator("#came")).toBeVisible();
  expect(page.url()).toMatch(/\/loan\/$/); // the numbers leave the address bar at once
  await page.reload();
  await expect(page.locator("#p")).toHaveValue("35,00,000");
});

test("copy a link, and it opens with the same numbers and ticks", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.copied = t; } } }));
  await page.goto("/loan/");
  await page.fill("#p", "60 lakh"); await page.check("#c2"); await page.check("#c4"); await page.uncheck("#c1");
  const want = await page.locator("#resh").textContent();
  await page.click("#copy");
  await expect(page.locator("#copy-n")).toContainText("Copied");
  const link = await page.evaluate(() => window.copied);
  await page.goto("/docs/"); await page.goto(link.replace("#", "&utm_campaign=x#"));
  await expect(page.locator("#p")).toHaveValue("60,00,000");
  await expect(page.locator("#resh")).toHaveText(want);
  await expect(page.locator("#c1")).not.toBeChecked();
  expect(page.url()).toMatch(/\/loan\/$/);
});

test("help reaches Russel, and the report goes only if you tick", async ({ page }) => {
  await page.goto("/loan/");
  const text = async () => new URL(await page.locator("#ask-me").getAttribute("href")).searchParams.get("text");
  expect(await text()).toBe("Hi Russel, I have a question about Loan check.");
  await page.check("#inc");
  expect(await text()).toContain("You still owe: ₹30.6 lakh");
  await page.fill("#n", "15");
  expect(await text()).toContain("over 15 years");
});

test("the picture to share has no amounts to leak", async ({ page }) => {
  await page.goto("/loan/");
  await page.click("#mk");
  await expect(page.locator("#im")).toHaveAttribute("src", /^data:image\/png/);
  await expect(page.locator("#im")).toHaveAttribute("alt", "Out of every ₹100, ₹75 is interest.");
  await page.click("#pic [data-close]");
  await expect(page.locator("#pic")).toBeHidden();
});

test("the report is emailed to the address you type", async ({ page }, info) => {
  await page.goto("/loan/");
  await expect(page.locator("#keep [data-how]")).toContainText("To any address, once");
  await page.check("#c2");
  await page.click("#keep [data-send=mail]");
  await expect(page.locator("#mail-to")).toBeFocused();
  expect(await axe(page)).toEqual([]);
  expect(decodeURIComponent(await page.locator("#mail-own").getAttribute("href"))).toMatch(/^mailto:\?subject=My loan check&body=My loan check/);
  const note = page.locator("#mail-n"), send = async (to) => { await page.fill("#mail-to", to); await page.click("#mail-go"); };
  const mail = page.locator("#mail"), title = page.locator("#mail-h");
  await send("not an address");
  await expect(note).toContainText("doesn\u2019t look like");
  await expect(page.locator("#mail-to")).toBeFocused();
  const me = `me-${info.project.name.replace(" ", "")}@example.com`, asked = page.waitForRequest("**/api/email");
  await send(me);
  await expect(title).toHaveText("Sending\u2026");
  await expect(page.locator("#mail-f")).toBeHidden();
  expect((await asked).postDataJSON()).toMatchObject({ app: "loan", data: { p: 3500000, more: 3000, yearly: 1 } });
  await expect(title).toHaveText("It\u2019s on its way");
  await expect(title).toBeFocused();
  await expect(mail.locator("strong")).toHaveText(me);
  expect(await axe(page)).toEqual([]);
  // The same report again isn't sent twice, and it says so.
  await mail.getByRole("button", { name: "Done" }).click();
  await page.click("#keep [data-send=mail]");
  await expect(page.locator("#mail-f")).toBeVisible();
  await page.click("#mail-go");
  await expect(title).toHaveText("Already on its way");
  await mail.getByRole("button", { name: "another address" }).click();
  await expect(page.locator("#mail-to")).toHaveValue("");
  await send("refused@example.com");
  await expect(note).toContainText("didn\u2019t work");
  await send("down@example.com");
  await expect(title).toHaveText("It didn\u2019t send");
  await expect(page.locator("#mail-own")).toBeVisible();
  await mail.getByRole("button", { name: "Try again" }).click();
  await expect(title).toHaveText("Sending\u2026");
  await expect(title).toHaveText("It didn\u2019t send");
  await page.click("#mail .x");
  await expect(page.locator("#mail")).toBeHidden();
});

test("closing the email screen while it sends doesn't lose the news", async ({ page }, info) => {
  await page.goto("/loan/");
  await expect(page.locator("#keep [data-how]")).toContainText("To any address, once");
  await page.click("#keep [data-send=mail]");
  await page.fill("#mail-to", `away-${info.project.name.replace(" ", "")}@example.com`);
  await page.mouse.click(8, 8); // outside
  await expect(page.locator("#mail")).toBeHidden();
  await page.click("#keep [data-send=mail]");
  await expect(page.locator("#mail-to")).toHaveValue(/^away-/); // what was typed is still there
  await page.click("#mail-go");
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.locator(".toast")).toContainText("Your report is on its way to away-");
});

test("without a sender, the button opens your own email app", async ({ page }) => {
  await page.route("**/api/email", (r) => r.fulfill({ json: { ok: false } }));
  await page.goto("/loan/");
  await expect(page.locator("#keep [data-how]")).toContainText("Opens your email app");
  expect(decodeURIComponent(await page.locator("#keep [data-send=mail]").getAttribute("href"))).toMatch(/^mailto:\?subject=My loan check&body=/);
  await expect(page.locator("#keep [data-send=mail]")).not.toHaveAttribute("aria-haspopup");
});
