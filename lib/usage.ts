import { db } from "@/lib/db";

/** First instant of the current calendar month, UTC. */
export function startOfMonthUtc(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export interface MonthlyUsage {
  requests: number;
  tokens: number;
  tokensIn: number;
  tokensOut: number;
}

/** Usage for one user this month. Always filtered by user id. */
export async function getMonthlyUsage(userId: string): Promise<MonthlyUsage> {
  const agg = await db.usageEvent.aggregate({
    where: { userId, createdAt: { gte: startOfMonthUtc() } },
    _count: { _all: true },
    _sum: { tokensIn: true, tokensOut: true },
  });
  const tokensIn = agg._sum.tokensIn ?? 0;
  const tokensOut = agg._sum.tokensOut ?? 0;
  return { requests: agg._count._all, tokens: tokensIn + tokensOut, tokensIn, tokensOut };
}

export async function recordUsage(input: { userId: string; route: string; tokensIn: number; tokensOut: number }) {
  await db.usageEvent.create({ data: input });
}

export async function getRecentUsage(userId: string, take = 10) {
  return db.usageEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take });
}
