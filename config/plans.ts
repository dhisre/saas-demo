/**
 * Plans, limits and Stripe price ids. Price ids come from env vars, never from code.
 * Add a plan: add it here, add an env var, create the price in Stripe.
 */
export type PlanId = "free" | "starter" | "pro";

export interface PlanConfig {
  id: PlanId;
  name: string;
  description: string;
  /** Display price in USD per month. Stripe price is the source of truth for billing. */
  priceMonthly: number;
  /** Env var name that holds the Stripe price id. Null for the free plan. */
  priceEnv: "STRIPE_PRICE_STARTER" | "STRIPE_PRICE_PRO" | null;
  features: string[];
  limits: {
    /** AI requests per calendar month. */
    requestsPerMonth: number;
    /** AI tokens (in + out) per calendar month. */
    tokensPerMonth: number;
    /** AI requests per minute per user. */
    requestsPerMinute: number;
  };
}

export const plans: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    description: "Try the product.",
    priceMonthly: 0,
    priceEnv: null,
    features: ["Dashboard access", "Community support"],
    // Free users cannot call the AI endpoint (it needs an active paid plan).
    limits: { requestsPerMonth: 0, tokensPerMonth: 0, requestsPerMinute: 0 },
  },
  starter: {
    id: "starter",
    name: "Starter",
    description: "For solo makers.",
    priceMonthly: 9,
    priceEnv: "STRIPE_PRICE_STARTER",
    features: ["100 AI requests / month", "50,000 tokens / month", "Email support"],
    limits: { requestsPerMonth: 100, tokensPerMonth: 50_000, requestsPerMinute: 5 },
  },
  pro: {
    id: "pro",
    name: "Pro",
    description: "For growing products.",
    priceMonthly: 29,
    priceEnv: "STRIPE_PRICE_PRO",
    features: ["1,000 AI requests / month", "500,000 tokens / month", "Priority support"],
    limits: { requestsPerMonth: 1000, tokensPerMonth: 500_000, requestsPerMinute: 10 },
  },
};

/** Order used to compare plans for gating. */
export const planOrder: PlanId[] = ["free", "starter", "pro"];

export const paidPlans = [plans.starter, plans.pro];

export function isPlanId(value: string): value is PlanId {
  return value in plans;
}

/** Stripe price id for a plan, read from env at call time. */
export function getPriceId(plan: PlanId): string | null {
  const key = plans[plan].priceEnv;
  return key ? (process.env[key] ?? null) : null;
}

/** Map a Stripe price id to a plan. Unknown price ids map to "free". */
export function planFromPriceId(priceId: string | null | undefined): PlanId {
  if (!priceId) return "free";
  for (const plan of paidPlans) {
    if (getPriceId(plan.id) === priceId) return plan.id;
  }
  return "free";
}
