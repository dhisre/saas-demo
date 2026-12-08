import { NextResponse } from "next/server";
import { z } from "zod";
import { generate, getProviderName } from "@/lib/ai/provider";
import { requirePlanApi } from "@/lib/plan";
import { rateLimit } from "@/lib/rate-limit";
import { getMonthlyUsage, recordUsage } from "@/lib/usage";

export const runtime = "nodejs";

const MAX_PROMPT_CHARS = 2000;
const MAX_OUTPUT_TOKENS = 512;

const inputSchema = z.object({
  prompt: z.string().trim().min(1).max(MAX_PROMPT_CHARS),
  maxTokens: z.number().int().min(1).max(MAX_OUTPUT_TOKENS).default(256),
});

export async function POST(req: Request) {
  // 1 and 2: session, then an active paid plan (401 / 403).
  const gate = await requirePlanApi("starter");
  if (!gate.ok) return gate.response;
  const { userId, entitlement } = gate;
  const limits = entitlement.config.limits;

  // 3: per user per minute (429).
  const rl = await rateLimit("ai", userId, limits.requestsPerMinute, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again soon." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  // 4: monthly quota from UsageEvent (429).
  const usage = await getMonthlyUsage(userId);
  if (usage.requests >= limits.requestsPerMonth || usage.tokens >= limits.tokensPerMonth) {
    return NextResponse.json({ error: "Monthly quota reached for your plan" }, { status: 429 });
  }

  // 5: validate input with Zod.
  const parsed = inputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", maxPromptChars: MAX_PROMPT_CHARS }, { status: 400 });
  }

  // 6: provider adapter. Never return provider errors to the client.
  let result;
  try {
    result = await generate({ prompt: parsed.data.prompt, maxTokens: parsed.data.maxTokens });
  } catch (e) {
    console.error("[ai] provider error", e);
    return NextResponse.json({ error: "The AI service is unavailable. Try again later." }, { status: 502 });
  }

  // 7: save usage with token counts from the provider.
  await recordUsage({ userId, route: "/api/ai/generate", tokensIn: result.tokensIn, tokensOut: result.tokensOut });

  // 8: JSON reply.
  return NextResponse.json({
    text: result.text,
    tokensIn: result.tokensIn,
    tokensOut: result.tokensOut,
    demo: getProviderName() === "mock",
  });
}
