import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { getEntitlement } from "@/lib/plan";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;
  const e = await getEntitlement(session.user.id);
  const paid = e.effectivePlan !== "free";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Hello, {session.user.name}</h1>

      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
          <CardDescription>Read from your account, kept in sync by Stripe.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted-foreground">Plan</dt>
              <dd className="font-medium">{e.config.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Status</dt>
              <dd className="font-medium capitalize">{e.status.replace("_", " ")}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">{e.cancelAtPeriodEnd ? "Ends on" : "Renews on"}</dt>
              <dd className="font-medium">{paid ? formatDate(e.currentPeriodEnd) : "None"}</dd>
            </div>
          </dl>
          <div className="mt-5">
            {paid ? (
              <Button asChild variant="outline">
                <Link href="/billing">Manage billing</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/pricing">Pick a plan</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
