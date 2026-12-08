import { generateAnthropic } from "./anthropic";
import { generateMock } from "./mock";
import { generateOpenAI } from "./openai";

export interface GenerateInput {
  prompt: string;
  maxTokens: number;
}

export interface GenerateResult {
  text: string;
  tokensIn: number;
  tokensOut: number;
}

export type ProviderName = "mock" | "anthropic" | "openai";

export function getProviderName(): ProviderName {
  const v = process.env.AI_PROVIDER;
  return v === "anthropic" || v === "openai" ? v : "mock";
}

/** True when replies are simulated. The UI must say so. */
export function isDemoMode(): boolean {
  return getProviderName() === "mock";
}

/** The only function the rest of the app calls. Add a provider here. */
export async function generate(input: GenerateInput): Promise<GenerateResult> {
  switch (getProviderName()) {
    case "anthropic":
      return generateAnthropic(input);
    case "openai":
      return generateOpenAI(input);
    default:
      return generateMock(input);
  }
}
