import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Records a demo video and screenshots of the app.
 * Needs the seeded demo user (`npm run seed`) with an active subscription (subscribe once with a Stripe test card).
 * Output: gig-assets/video/demo.webm and gig-assets/screenshots/*.png (both git-ignored).
 */
const OUT = path.resolve("gig-assets");
const SHOTS = path.join(OUT, "screenshots");
const VIDEO = path.join(OUT, "video");
const EMAIL = "demo@example.com";
const PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "demo-password-123";

const CURSOR_SCRIPT = `
  window.addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.id = "demo-cursor";
    dot.style.cssText = "position:fixed;z-index:2147483647;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(31,90,67,.35);border:2px solid #1f5a43;pointer-events:none;left:-50px;top:-50px;transition:transform .12s";
    document.documentElement.appendChild(dot);
    window.addEventListener("mousemove", (e) => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
    window.addEventListener("mousedown", () => { dot.style.transform = "scale(.7)"; }, true);
    window.addEventListener("mouseup", () => { dot.style.transform = "scale(1)"; }, true);
  });
`;

async function glideTo(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 28 });
  await page.waitForTimeout(250);
}

async function click(page: Page, target: Locator) {
  await glideTo(page, target);
  await target.click();
}

async function typeInto(page: Page, target: Locator, text: string, delay = 55) {
  await click(page, target);
  await target.pressSequentially(text, { delay });
}

const pause = (page: Page, ms = 1800) => page.waitForTimeout(ms);
/** Still screenshots: hide the demo cursor, take the picture, show it again. */
async function shot(page: Page, name: string) {
  const setCursor = (display: string) =>
    page.evaluate((d) => {
      const el = document.getElementById("demo-cursor");
      if (el) el.style.display = d;
    }, display);
  await setCursor("none");
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  await setCursor("block");
}

/** Reset the demo user's usage rows so the usage page starts clean. Only touches the demo user. */
async function resetDemoUsage() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('DELETE FROM usage_event WHERE "userId" = (SELECT id FROM "user" WHERE email = $1)', [EMAIL]);
    await client.query("DELETE FROM rate_limit WHERE key LIKE 'ai:%'");
  } finally {
    await client.end();
  }
}

async function signIn(page: Page) {
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("record demo video and screenshots", async ({ browser }) => {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync(VIDEO, { recursive: true });

  // Warm-up (not recorded): the dev server compiles each route on first use.
  const warm = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const wp = await warm.newPage();
  await wp.goto("/");
  await wp.goto("/pricing");
  await wp.goto("/login");
  await signIn(wp);
  for (const p of ["/playground", "/usage", "/billing", "/settings"]) await wp.goto(p);
  await wp.request.post("/api/ai/generate", { data: { prompt: "warm up" } });
  await warm.close();
  await resetDemoUsage();

  // Recorded run.
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
    recordVideo: { dir: path.join(OUT, "raw"), size: { width: 1280, height: 720 } },
  });
  await context.addInitScript(CURSOR_SCRIPT);
  const page = await context.newPage();

  // 1. Home
  await page.goto("/");
  await pause(page, 2200);
  await shot(page, "01-home");

  // 2. Pricing
  await click(page, page.getByRole("link", { name: "Pricing" }).first());
  await expect(page.getByRole("heading", { name: "Pricing" })).toBeVisible();
  await pause(page, 2600);
  await shot(page, "02-pricing");

  // 3. Sign in
  await click(page, page.getByRole("link", { name: "Sign in", exact: true }));
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await pause(page, 800);
  await typeInto(page, page.getByLabel("Email"), EMAIL);
  await typeInto(page, page.getByLabel("Password"), PASSWORD, 40);
  await shot(page, "03-sign-in");
  await click(page, page.getByRole("button", { name: "Sign in" }));
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Subscription")).toBeVisible();
  await pause(page, 2600);
  await shot(page, "04-dashboard");

  // 4. AI playground: three requests
  await click(page, page.getByRole("link", { name: "AI playground" }));
  await expect(page.getByRole("heading", { name: "AI playground" })).toBeVisible();
  await pause(page, 1200);
  const prompts = [
    "Write a product description for a reusable water bottle.",
    "Draft a friendly reminder email about an unpaid invoice.",
    "Suggest three names for a meal planning app.",
  ];
  for (const [i, prompt] of prompts.entries()) {
    const box = page.getByLabel("Prompt");
    await box.fill("");
    await typeInto(page, box, prompt, 28);
    await click(page, page.getByRole("button", { name: "Generate" }));
    await expect(page.getByText("Demo mode - simulated AI reply").nth(0)).toBeVisible();
    await expect(page.getByText(prompt.slice(0, 30)).last()).toBeVisible();
    await pause(page, i === 0 ? 2400 : 1500);
    if (i === 0) await shot(page, "05-ai-playground");
  }

  // 5. Usage
  await click(page, page.getByRole("link", { name: "Usage" }));
  await expect(page.getByRole("heading", { name: "Usage" })).toBeVisible();
  await expect(page.getByText("Recent requests")).toBeVisible();
  await pause(page, 3000);
  await shot(page, "06-usage");

  // 6. Billing
  await click(page, page.getByRole("link", { name: "Billing" }));
  await expect(page.getByRole("heading", { name: "Billing" })).toBeVisible();
  await pause(page, 3000);
  await shot(page, "07-billing");

  // 7. Sign out
  await click(page, page.getByRole("button", { name: "Sign out" }));
  await expect(page).toHaveURL("/");
  await pause(page, 1500);

  const video = page.video();
  await context.close();
  if (video) await video.saveAs(path.join(VIDEO, "demo.webm"));

  // Mobile screenshots (not recorded).
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const mp = await mobile.newPage();
  await mp.goto("/pricing");
  await pause(mp, 800);
  await shot(mp, "08-mobile-pricing");
  await mp.goto("/login");
  await signIn(mp);
  await mp.goto("/usage");
  await expect(mp.getByText("Recent requests")).toBeVisible();
  await pause(mp, 800);
  await shot(mp, "09-mobile-usage");
  await mobile.close();
});
