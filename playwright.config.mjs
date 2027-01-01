import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests", testMatch: "*.spec.mjs", fullyParallel: true, forbidOnly: !!process.env.CI, reporter: "line", timeout: 30000,
  use: { baseURL: "http://localhost:4321", timezoneId: "Europe/London", launchOptions: { args: ["--disable-3d-apis"] } },
  projects: [
    { name: "small phone", use: { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: "laptop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: "node scripts/serve.mjs", url: "http://localhost:4321/version.json", reuseExistingServer: !process.env.CI },
});
