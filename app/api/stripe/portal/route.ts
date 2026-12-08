import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const row = await db.subscription.findUnique({ where: { userId: session.user.id } });
  if (!row) return NextResponse.json({ error: "No billing account yet" }, { status: 404 });

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const portal = await getStripe().billingPortal.sessions.create({
    customer: row.stripeCustomerId,
    return_url: `${appUrl}/billing`,
  });
  return NextResponse.json({ url: portal.url });
}
