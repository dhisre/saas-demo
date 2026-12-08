"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";

interface Reply {
  text: string;
  tokensIn: number;
  tokensOut: number;
  demo: boolean;
}

export function AiPlayground() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const prompt = String(new FormData(e.currentTarget).get("prompt") ?? "");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = (await res.json()) as Partial<Reply> & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setReply(data as Reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <Label htmlFor="prompt">Prompt</Label>
        <Textarea id="prompt" name="prompt" maxLength={2000} required placeholder="Write a product description for a reusable water bottle." />
        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate"}
        </Button>
      </form>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {reply ? (
        <div className="rounded-lg border border-border bg-card p-4">
          {reply.demo ? <p className="mb-2 text-sm font-medium">Demo mode - simulated AI reply</p> : null}
          <p className="whitespace-pre-wrap text-sm">{reply.text}</p>
          <p className="mt-3 font-mono text-xs tabular-nums text-muted-foreground">
            tokens in {reply.tokensIn} / out {reply.tokensOut}
          </p>
        </div>
      ) : null}
    </div>
  );
}
