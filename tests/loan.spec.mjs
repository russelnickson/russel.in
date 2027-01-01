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
  await page.click("#keep a[href='#report']");
  await expect(page.locator("#rep")).toBeVisible();
  await expect(page.locator("#app")).toBeHidden();
  await expect(page.locator("#rp")).toContainText("Pay one extra EMI every year");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(await axe(page)).toEqual([]);
  await page.click(".tools .lk");
  await expect(page.locator("#app")).toBeVisible();
});

test("the report is one page on paper", async ({ page }, info) => {
  await page.goto("/loan/#report");
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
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
  await send("not an address");
  await expect(note).toContainText("doesn\u2019t look like");
  const asked = page.waitForRequest("**/api/email");
  await send(`me-${info.project.name.replace(" ", "")}@example.com`);
  expect((await asked).postDataJSON()).toMatchObject({ app: "loan", data: { p: 3500000, more: 3000, yearly: 1 } });
  await expect(note).toContainText("Sent.");
  await expect(page.locator("#mail-to")).toHaveValue("");
  await send("down@example.com");
  await expect(note).toContainText("didn\u2019t send");
  await page.click("#mail [data-close]");
  await expect(page.locator("#mail")).toBeHidden();
});

test("without a sender, the button opens your own email app", async ({ page }) => {
  await page.route("**/api/email", (r) => r.fulfill({ json: { ok: false } }));
  await page.goto("/loan/");
  await expect(page.locator("#keep [data-how]")).toContainText("your own email or WhatsApp");
  expect(decodeURIComponent(await page.locator("#keep [data-send=mail]").getAttribute("href"))).toMatch(/^mailto:\?subject=My loan check&body=/);
  await expect(page.locator("#keep [data-send=mail]")).not.toHaveAttribute("aria-haspopup");
});
