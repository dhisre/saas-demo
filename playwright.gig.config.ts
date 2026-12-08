import "dotenv/config";
import { defineConfig } from "@playwright/test";

// Config for `npm run gig:capture`: records the demo video and screenshots for a portfolio or gig.
export default defineConfig({
  testDir: "./gig",
  workers: 1,
  timeout: 300_000,
  expect: { timeout: 30_000 },
  reporter: [["list"]],
  outputDir: "./gig-assets/raw",
  use: {
    baseURL: "http://localhost:3000",
    channel: process.env.PW_CHANNEL ?? "chrome",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
