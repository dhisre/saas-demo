import type { GenerateInput, GenerateResult } from "./provider";

/** Rough token estimate for the demo: one token is about 0.75 words. */
function estimateTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 0.75));
}

/**
 * No-key demo provider. No network, no cost.
 * Returns a template reply and fake token counts. It is not a real model.
 */
export async function generateMock({ prompt, maxTokens }: GenerateInput): Promise<GenerateResult> {
  const topic = prompt.trim().replace(/\s+/g, " ").slice(0, 80);
  const full = [
    `Simulated reply for: "${topic}".`,
    "This text comes from the built-in demo provider. No AI model ran.",
    "Quota, rate limit and usage tracking work the same as with a real provider.",
  ].join(" ");

  const maxWords = Math.max(1, Math.floor(maxTokens * 0.75));
  const words = full.split(/\s+/);
  const text = words.length > maxWords ? words.slice(0, maxWords).join(" ") : full;

  return { text, tokensIn: estimateTokens(prompt), tokensOut: estimateTokens(text) };
}
