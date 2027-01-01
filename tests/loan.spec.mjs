import { readFileSync } from "node:fs";
import { test, expect, axe } from "./base.mjs";

test("from the home page to where you stand", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Check my loan" }).click();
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
  await expect(page.locator("#keep [data-send=wa]")).toHaveText("Share via WhatsApp");
  await expect(page.locator("#bub")).toContainText("Pay one extra EMI every year");
  await expect(page.locator("#bub strong").first()).toHaveText("My loan check");
});

test("the PDF is one A4 page, with words you can search", async ({ page }) => {
  await page.addInitScript(() => { navigator.canShare = undefined; });
  await page.goto("/loan/");
  for (const [p, n, k, all] of [["78 lakh", "20", "5", true], ["4,567 lakh", "27.4", "0", false]]) {
    await page.fill("#p", p); await page.fill("#n", n); await page.fill("#k", k);
    for (const c of ["#c1", "#c2", "#c3", "#c4"]) await page.setChecked(c, all);
    const [file] = await Promise.all([page.waitForEvent("download"), page.click("#pdf")]);
    expect(file.suggestedFilename()).toBe("my-loan-check.pdf");
    const pdf = readFileSync(await file.path(), "latin1");
    expect(pdf.match(/\/Type \/Page\b(?!s)/g)).toHaveLength(1);
    expect(pdf).toContain("/MediaBox [0 0 595 842]");
    for (const say of ["What to ask the bank", all ? "Rs 78 lakh over 20 years" : "Rs 45.67 crore"]) expect(pdf).toContain(say);
    const spots = [...pdf.matchAll(/\/F [\d.]+ Tf 1 0 0 1 ([\d.-]+) ([\d.-]+) Tm/g)];
    expect(spots.length).toBeGreaterThan(15);
    for (const [, x, y] of spots) { expect(+x).toBeGreaterThanOrEqual(39); expect(+x).toBeLessThan(556); expect(+y).toBeGreaterThan(20); expect(+y).toBeLessThan(842); }
  }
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
  await expect(page.locator("#keep [data-how]")).toContainText("you type an address");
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

test("without a sender, the button opens your own email app", async ({ page }) => {
  await page.route("**/api/email", (r) => r.fulfill({ json: { ok: false } }));
  await page.goto("/loan/");
  await expect(page.locator("#keep [data-how]")).toContainText("your own email app opens");
  expect(decodeURIComponent(await page.locator("#keep [data-send=mail]").getAttribute("href"))).toMatch(/^mailto:\?subject=My loan check&body=/);
  await expect(page.locator("#keep [data-send=mail]")).not.toHaveAttribute("aria-haspopup");
});
