import { expect, test } from "@playwright/test";
import { E2E_EMAIL_DOMAIN } from "./constants";

// One user per run. Removed by global-teardown.
const email = `e2e-${Date.now()}@${E2E_EMAIL_DOMAIN}`;
const password = "e2e-password-123";

test("public pages load", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Pricing" })).toBeVisible();
  await expect(page.getByText("Starter", { exact: true })).toBeVisible();

  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "Terms of Service" })).toBeVisible();
});

test("protected pages redirect to login without a session", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});

test("sign up, free plan is gated, sign out, sign in", async ({ page }) => {
  // Sign up
  await page.goto("/signup");
  await page.getByLabel("Name").fill("E2E User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: "Hello, E2E User" })).toBeVisible();
  await expect(page.getByText("Free", { exact: true })).toBeVisible();

  // Plan gate: page redirects, API refuses.
  await page.goto("/playground");
  await expect(page).toHaveURL(/\/billing\?need=starter/);
  const api = await page.request.post("/api/ai/generate", { data: { prompt: "hello" } });
  expect(api.status()).toBe(403);

  // Sign out, then protected page needs login again.
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/usage");
  await expect(page).toHaveURL(/\/login/);

  // Sign in again
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/usage/);
  await expect(page.getByRole("heading", { name: "Usage" })).toBeVisible();
});

test("webhook rejects a request without a valid signature", async ({ request }) => {
  const res = await request.post("/api/stripe/webhook", {
    data: JSON.stringify({ id: "evt_fake", type: "customer.subscription.updated" }),
    headers: { "content-type": "application/json", "stripe-signature": "t=1,v1=bad" },
  });
  expect(res.status()).toBe(400);
});
