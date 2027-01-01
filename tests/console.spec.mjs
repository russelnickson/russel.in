import { test, expect, axe, overflow } from "./base.mjs";

// The owner here is owner@example.com, set in scripts/serve.mjs. One project at a time: the last code sent is shared.
test("the way in, a note, a test and the way out", async ({ page }, info) => {
  test.skip(info.project.name === "small phone", "two sizes are enough, and they share a database");
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/console");
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
  const code = async () => {
    await page.getByLabel("Your email address").fill("owner@example.com");
    const [r] = await Promise.all([page.waitForResponse("**/api/console"), page.getByRole("button", { name: "Send me a code" }).click()]);
    return (await (await page.request.get(`/last-code?ticket=${(await r.json()).ticket}`)).text());
  };
  const right = await code();
  await page.getByLabel("The code").fill("00000000");
  await page.getByRole("button", { name: "Come in" }).click();
  await expect(page.getByRole("alert")).toContainText("didn’t work");
  expect(await axe(page)).toEqual([]);
  await page.getByLabel("The code").fill(right);
  await page.getByRole("button", { name: "Come in" }).click();
  await expect(page.getByRole("tab", { name: "What he knows" })).toBeVisible();
  expect(await axe(page)).toEqual([]);
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  const name = `Note from ${info.project.name}`;
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByLabel("Title").fill(name);
  await page.getByLabel("What he should know").fill("<img src=x onerror=alert(1)> is only text");
  await page.getByLabel("Kind").selectOption("fact");
  await page.getByLabel("State").selectOption("live");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert").first()).toContainText("needs a source");
  await page.getByLabel("State").selectOption("draft");
  await page.getByRole("button", { name: "Save" }).click();
  const li = page.locator(".list li", { hasText: name });
  await expect(li).toContainText("<img src=x");
  await expect(li.locator("img")).toHaveCount(0);
  await li.getByRole("button", { name: "Delete" }).click();
  await li.getByRole("button", { name: "Delete for good?" }).click();
  await expect(li).toHaveCount(0);

  await page.getByRole("tab", { name: "Try him" }).click();
  await page.getByRole("button", { name: "Who are you, really?" }).click();
  await expect(page.getByText("What he was given for that")).toBeVisible();
  await page.getByRole("tab", { name: "Tests" }).click();
  await page.getByRole("button", { name: "Run them all" }).click();
  await expect(page.getByText(/^\d+ of \d+passed$/)).toBeVisible();
  expect(await axe(page)).toEqual([]);
  for (const t of ["How he speaks", "What people said"]) { await page.getByRole("tab", { name: t }).click(); expect(await axe(page)).toEqual([]); }
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByLabel("Your email address")).toBeVisible();
  expect(errors).toEqual([]);
});
