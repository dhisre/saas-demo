import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { planFromPriceId } from "@/config/plans";
import { planAtLeast } from "@/lib/plan";

describe("planFromPriceId", () => {
  const saved = { ...process.env };
  beforeEach(() => {
    process.env.STRIPE_PRICE_STARTER = "price_starter_test";
    process.env.STRIPE_PRICE_PRO = "price_pro_test";
  });
  afterEach(() => {
    process.env = { ...saved };
  });

  it("maps known price ids", () => {
    expect(planFromPriceId("price_starter_test")).toBe("starter");
    expect(planFromPriceId("price_pro_test")).toBe("pro");
  });
  it("maps unknown or missing price ids to free", () => {
    expect(planFromPriceId("price_other")).toBe("free");
    expect(planFromPriceId(null)).toBe("free");
  });
});

describe("planAtLeast", () => {
  it("orders plans", () => {
    expect(planAtLeast("pro", "starter")).toBe(true);
    expect(planAtLeast("starter", "pro")).toBe(false);
    expect(planAtLeast("free", "free")).toBe(true);
  });
});
