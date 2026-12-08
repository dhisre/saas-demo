import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { planOrder, plans, type PlanConfig, type PlanId, isPlanId } from "@/config/plans";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

/** Stripe statuses that count as a working subscription. */
const ACTIVE_STATUSES = new Set(["active", "trialing"]);

export interface Entitlement {
  /** Plan stored in the database (what the user paid for last). */
  plan: PlanId;
  status: string;
  /** Plan that applies now. "free" when the subscription is not active. */
  effectivePlan: PlanId;
  config: PlanConfig;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  hasStripeCustomer: boolean;
}

export async function getEntitlement(userId: string): Promise<Entitlement> {
  const sub = await db.subscription.findUnique({ where: { userId } });
  const plan: PlanId = sub && isPlanId(sub.plan) ? sub.plan : "free";
  const status = sub?.status ?? "none";
  const effectivePlan: PlanId = ACTIVE_STATUSES.has(status) ? plan : "free";
  return {
    plan,
    status,
    effectivePlan,
    config: plans[effectivePlan],
    currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: sub?.cancelAtPeriodEnd ?? false,
    hasStripeCustomer: Boolean(sub?.stripeCustomerId),
  };
}

export function planAtLeast(have: PlanId, need: PlanId): boolean {
  return planOrder.indexOf(have) >= planOrder.indexOf(need);
}

/**
 * Gate a page (server component). Redirects to /login or /billing.
 * Always checks on the server. Never rely on UI hiding alone.
 */
export async function requirePlan(minPlan: PlanId) {
  const session = await getSession();
  if (!session) redirect("/login");
  const entitlement = await getEntitlement(session.user.id);
  if (!planAtLeast(entitlement.effectivePlan, minPlan)) redirect(`/billing?need=${minPlan}`);
  return { session, entitlement };
}

type ApiGate =
  | { ok: true; userId: string; entitlement: Entitlement }
  | { ok: false; response: NextResponse };

/** Gate an API route. Returns 401 without a session, 403 without the plan. */
export async function requirePlanApi(minPlan: PlanId): Promise<ApiGate> {
  const session = await getSession();
  if (!session) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const entitlement = await getEntitlement(session.user.id);
  if (!planAtLeast(entitlement.effectivePlan, minPlan)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "An active subscription is required", requiredPlan: minPlan }, { status: 403 }),
    };
  }
  return { ok: true, userId: session.user.id, entitlement };
}
