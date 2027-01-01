import { test, expect } from "./base.mjs";

const visit = async (page, url) => {
  const sent = [];
  page.on("request", (r) => { if (r.url().endsWith("/api/from")) sent.push(r.postDataJSON()); });
  await page.goto(url);
  await page.waitForTimeout(300);
  return sent;
};

test("a tagged link is counted once, and the tags leave the address", async ({ page }) => {
  const sent = await visit(page, "/loan/?utm_source=LinkedIn&utm_medium=post&utm_campaign=launch&x=1#p=6000000&n=15&k=2&r=9&yearly=1");
  expect(sent).toEqual([{ page: "/loan/", source: "LinkedIn", medium: "post", campaign: "launch" }]);
  await expect(page.locator("#p")).toHaveValue("60,00,000");
  await expect(page.locator("#c2")).toBeChecked();
  expect(page.url()).toMatch(/\/loan\/\?x=1$/);
  await page.reload(); await page.waitForTimeout(300);
  expect(sent).toHaveLength(1);
});

test("tags put after the # still work, and never spoil the numbers", async ({ page }) => {
  for (const end of ["?utm_source=x&utm_medium=post", "&utm_source=x&utm_medium=post"]) {
    await page.goto("/docs/");
    await visit(page, `/loan/#p=6000000&n=15&k=2&r=9${end}`);
    await expect(page.locator("#r")).toHaveValue("9");
    await expect(page.locator("#p")).toHaveValue("60,00,000");
  }
});

test("without tags, nothing is sent and the address stays as it is", async ({ page }) => {
  expect(await visit(page, "/help?a=b#which")).toEqual([]);
  expect(page.url()).toMatch(/\/help\?a=b#which$/);
});
