"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface Props extends Omit<ButtonProps, "onClick"> {
  /** Plan to buy. Omit to open the billing portal instead. */
  plan?: "starter" | "pro";
  children: React.ReactNode;
}

/** Calls the checkout (or portal) route, then sends the browser to the Stripe page. */
export function CheckoutButton({ plan, children, ...props }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(plan ? "/api/stripe/checkout" : "/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: plan ? JSON.stringify({ plan }) : undefined,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Could not open Stripe");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div>
      <Button onClick={go} disabled={loading} {...props}>
        {loading ? "Opening Stripe..." : children}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
