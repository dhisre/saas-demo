import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton } from "@/components/checkout-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { getEntitlement } from "@/lib/plan";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ checkout?: string; need?: string }> }) {
  const session = await getSession();
  if (!session) return null;
  const { checkout, need } = await searchParams;
  const e = await getEntitlement(session.user.id);
  const paid = e.effectivePlan !== "free";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>

      {checkout === "success" ? (
        <p role="status" className="rounded-md border border-border bg-muted p-3 text-sm">
          Payment received. Stripe tells this app by webhook, so the plan below can take a few seconds to change. Reload the page if it still shows the old plan.
        </p>
      ) : null}
      {checkout === "canceled" ? (
        <p role="status" className="rounded-md border border-border bg-muted p-3 text-sm">
          Checkout canceled. You were not charged.
        </p>
      ) : null}
      {need ? (
        <p role="alert" className="rounded-md border border-border bg-muted p-3 text-sm">
          That page needs the {need} plan or higher.
        </p>
      ) : null}
      {e.status === "past_due" ? (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">
          Your last payment failed. Update your card in the billing portal to keep your plan.
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{e.config.name} plan</CardTitle>
          <CardDescription>
            Status: {e.status.replace("_", " ")}
            {paid ? `. ${e.cancelAtPeriodEnd ? "Ends" : "Renews"} on ${formatDate(e.currentPeriodEnd)}.` : "."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {e.hasStripeCustomer ? (
            <CheckoutButton variant="outline">Open billing portal</CheckoutButton>
          ) : null}
          {!paid ? (
            <Button asChild>
              <Link href="/pricing">See plans</Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        The billing portal is hosted by Stripe. There you change plan, update your card, see invoices and cancel.
      </p>
    </div>
  );
}
