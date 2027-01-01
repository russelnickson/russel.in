import { test as base, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Every test fails on a script error, or on anything loaded from another site.
export { expect };
export const test = base.extend({
  page: async ({ page }, use) => {
    const bad = [];
    page.on("pageerror", (e) => bad.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/status of (400|401|404|503)/.test(m.text()) && bad.push(m.text()));
    page.on("request", (r) => !/^(http:\/\/localhost:4321|data:|blob:)/.test(r.url()) && bad.push(`asked another site: ${r.url()}`));
    await use(page);
    expect(bad).toEqual([]);
  },
});
// Automatic accessibility checks. Returns what's wrong, as plain lines.
export async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`);
}
export const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
