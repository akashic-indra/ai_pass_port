import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8765",
    browserName: "chromium",
    viewport: { width: 1440, height: 1000 },
    launchOptions: process.env.AIPASS_BROWSER_PATH
      ? { executablePath: process.env.AIPASS_BROWSER_PATH }
      : {},
  },
  webServer: {
    command: "node scripts/serve-preview.mjs",
    url: "http://127.0.0.1:8765",
    reuseExistingServer: !process.env.CI,
  },
});
