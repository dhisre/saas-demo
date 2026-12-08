import type Stripe from "stripe";
import { beforeEach, describe, expect, it, vi } from "vitest";

// In-memory fake of the parts of Prisma that the webhook handler uses.
const state = vi.hoisted(() => ({
  events: new Set<string>(),
  sub: null as null | Record<string, unknown>,
}));

vi.mock("@/lib/db", () => {
  const tx = {
    stripeEvent: {
      create: async ({ data }: { data: { id: string } }) => {
        if (state.events.has(data.id)) throw Object.assign(new Error("dup"), { code: "P2002" });
        state.events.add(data.id);
      },
    },
    subscription: {
      findUnique: async () => state.sub,
      update: async ({ data }: { data: Record<string, unknown> }) => {
        state.sub = { ...state.sub, ...data };
      },
      upsert: async () => {},
    },
  };
  return { db: { $transaction: async (fn: (t: typeof tx) => Promise<void>) => fn(tx) } };
});

import { processStripeEvent } from "@/lib/stripe-webhook";

function subEvent(id: string, created: number, status: string, type = "customer.subscription.updated"): Stripe.Event {
  return {
    id,
    type,
    created,
    data: {
      object: {
        id: "sub_1",
        customer: "cus_1",
        status,
        metadata: {},
        cancel_at_period_end: false,
        cancel_at: null,
        items: { data: [{ price: { id: "price_x" }, current_period_end: 2_000_000_000 }] },
      },
    },
  } as unknown as Stripe.Event;
}

describe("processStripeEvent", () => {
  beforeEach(() => {
    state.events.clear();
    state.sub = { id: "row1", stripeCustomerId: "cus_1", stripeSubscriptionId: "sub_1", status: "none", lastEventAt: null };
  });

  it("applies an event once and reports duplicates", async () => {
    const e = subEvent("evt_1", 1000, "active");
    expect(await processStripeEvent(e)).toBe("processed");
    expect(state.sub?.status).toBe("active");
    expect(await processStripeEvent(e)).toBe("duplicate");
  });

  it("ignores an older event that arrives late", async () => {
    await processStripeEvent(subEvent("evt_2", 2000, "active"));
    await processStripeEvent(subEvent("evt_1", 1000, "past_due"));
    expect(state.sub?.status).toBe("active");
  });
});
