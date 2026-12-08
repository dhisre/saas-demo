import { describe, expect, it } from "vitest";
import { generateMock } from "@/lib/ai/mock";

describe("mock AI provider", () => {
  it("needs no key and returns token counts", async () => {
    const r = await generateMock({ prompt: "hello world", maxTokens: 256 });
    expect(r.text).toContain("Simulated reply");
    expect(r.tokensIn).toBeGreaterThan(0);
    expect(r.tokensOut).toBeGreaterThan(0);
  });
  it("respects maxTokens", async () => {
    const r = await generateMock({ prompt: "hello", maxTokens: 4 });
    expect(r.text.split(/\s+/).length).toBeLessThanOrEqual(3);
  });
});
