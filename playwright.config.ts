import "dotenv/config";
import { defineConfig } from "@playwright/test";

const port = 3000;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  // The dev server compiles routes on first use, which can take several seconds.
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  globalTeardown: "./e2e/global-teardown.ts",
  use: {
    baseURL: `http://localhost:${port}`,
    // Uses the installed Google Chrome. No browser download needed.
    // In CI run `npx playwright install chromium` and remove `channel`.
    channel: process.env.PW_CHANNEL ?? "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    // CI builds first. Locally the dev server is used. A running server on the port is reused.
    command: process.env.CI ? "npm run build && npm run start" : "npm run dev",
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
