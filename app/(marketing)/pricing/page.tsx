import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton } from "@/components/checkout-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { planOrder, plans } from "@/config/plans";
import { getSession } from "@/lib/auth";
import { getEntitlement } from "@/lib/plan";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const session = await getSession();
  const current = session ? (await getEntitlement(session.user.id)).effectivePlan : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Pricing</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Plans are billed monthly through Stripe. In this demo Stripe runs in test mode: use card 4242 4242 4242 4242 with any future date.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {planOrder.map((id) => {
          const plan = plans[id];
          const isCurrent = current === id;
          return (
            <Card key={id} className="flex flex-col">
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <p className="pt-3">
                  <span className="text-3xl font-semibold">${plan.priceMonthly}</span>
                  <span className="text-sm text-muted-foreground"> / month</span>
                </p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6">
                <ul className="space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                {id === "free" ? (
                  <Button asChild variant="outline" disabled={isCurrent}>
                    <Link href={session ? "/dashboard" : "/signup"}>{session ? "Open dashboard" : "Create account"}</Link>
                  </Button>
                ) : isCurrent ? (
                  <Button variant="outline" disabled>
                    Your plan
                  </Button>
                ) : session ? (
                  <CheckoutButton plan={id} className="w-full">
                    Subscribe to {plan.name}
                  </CheckoutButton>
                ) : (
                  <Button asChild>
                    <Link href="/login?next=/pricing">Sign in to subscribe</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
