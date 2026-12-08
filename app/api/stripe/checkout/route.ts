import { NextResponse } from "next/server";
import { z } from "zod";
import { getPriceId, paidPlans } from "@/config/plans";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const bodySchema = z.object({ plan: z.enum(paidPlans.map((p) => p.id) as [string, ...string[]]) });

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  const priceId = getPriceId(parsed.data.plan as "starter" | "pro");
  if (!priceId) return NextResponse.json({ error: "Plan is not configured" }, { status: 500 });

  const stripe = getStripe();
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const userId = session.user.id;

  // One Stripe customer per user. Created once and stored first, so webhook events can find it.
  let row = await db.subscription.findUnique({ where: { userId } });
  if (!row) {
    const customer = await stripe.customers.create({
      email: session.user.email,
      name: session.user.name,
      metadata: { userId },
    });
    row = await db.subscription.create({ data: { userId, stripeCustomerId: customer.id } });
  }

  // A user with a live subscription changes plan in the Customer Portal, not here.
  if (row.status === "active" || row.status === "trialing") {
    return NextResponse.json({ error: "Already subscribed. Use the billing portal." }, { status: 409 });
  }

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: row.stripeCustomerId,
    client_reference_id: userId,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: { metadata: { userId } },
    success_url: `${appUrl}/billing?checkout=success`,
    cancel_url: `${appUrl}/billing?checkout=canceled`,
  });

  return NextResponse.json({ url: checkout.url });
}
