import type { Metadata } from "next";
import { AiPlayground } from "@/components/ai-playground";
import { isDemoMode } from "@/lib/ai/provider";
import { requirePlan } from "@/lib/plan";

export const metadata: Metadata = { title: "AI playground" };

export default async function PlaygroundPage() {
  // Server-side plan gate. The API route checks again.
  await requirePlan("starter");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">AI playground</h1>
      <p className="text-sm text-muted-foreground">
        {isDemoMode()
          ? "Demo mode - simulated AI reply. No model runs. Quota, rate limit and usage records work as they do with a real provider."
          : "Replies come from the configured AI provider."}
      </p>
      <AiPlayground />
    </div>
  );
}
