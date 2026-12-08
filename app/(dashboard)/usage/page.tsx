import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UsageBar } from "@/components/usage-bar";
import { getSession } from "@/lib/auth";
import { getEntitlement } from "@/lib/plan";
import { getMonthlyUsage, getRecentUsage } from "@/lib/usage";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Usage" };

export default async function UsagePage() {
  const session = await getSession();
  if (!session) return null;
  const userId = session.user.id;

  const [e, usage, recent] = await Promise.all([getEntitlement(userId), getMonthlyUsage(userId), getRecentUsage(userId)]);
  const limits = e.config.limits;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Usage</h1>

      <Card>
        <CardHeader>
          <CardTitle>This month</CardTitle>
          <CardDescription>
            {e.config.name} plan. Counts reset on the first day of each month (UTC).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <UsageBar label="AI requests" used={usage.requests} limit={limits.requestsPerMonth} />
          <UsageBar label="Tokens" used={usage.tokens} limit={limits.tokensPerMonth} />
          {limits.requestsPerMonth === 0 ? (
            <p className="text-sm text-muted-foreground">The Free plan has no AI requests. Subscribe to a paid plan to use the endpoint.</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent requests</CardTitle>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests yet. Try the AI playground.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="pb-2 font-normal">Time (UTC)</th>
                  <th className="pb-2 text-right font-normal">Tokens in</th>
                  <th className="pb-2 text-right font-normal">Tokens out</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {recent.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="py-2">{r.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
                    <td className="py-2 text-right">{formatNumber(r.tokensIn)}</td>
                    <td className="py-2 text-right">{formatNumber(r.tokensOut)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
