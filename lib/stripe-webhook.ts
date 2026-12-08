import type Stripe from "stripe";
import { planFromPriceId } from "@/config/plans";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

type Tx = Prisma.TransactionClient;

export type ProcessResult = "processed" | "duplicate";

function isUniqueViolation(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}

/**
 * Idempotent processing. The event id is inserted first, in the same transaction
 * as the work. A repeated event id fails on the primary key, so nothing runs twice.
 */
export async function processStripeEvent(event: Stripe.Event): Promise<ProcessResult> {
  try {
    await db.$transaction(async (tx) => {
      await tx.stripeEvent.create({ data: { id: event.id, type: event.type } });
      await applyEvent(tx, event);
    });
    return "processed";
  } catch (e) {
    if (isUniqueViolation(e)) return "duplicate";
    throw e;
  }
}

const idOf = (v: string | { id: string } | null | undefined): string | null => (typeof v === "string" ? v : (v?.id ?? null));

async function applyEvent(tx: Tx, event: Stripe.Event): Promise<void> {
  const at = new Date(event.created * 1000);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const userId = session.client_reference_id;
      const customerId = idOf(session.customer);
      if (!userId || !customerId) return;
      await tx.subscription.upsert({
        where: { userId },
        create: { userId, stripeCustomerId: customerId, stripeSubscriptionId: idOf(session.subscription) },
        update: { stripeCustomerId: customerId, stripeSubscriptionId: idOf(session.subscription) ?? undefined },
      });
      return;
    }

    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const customerId = idOf(sub.customer);
      if (!customerId) return;

      const row =
        (await tx.subscription.findUnique({ where: { stripeCustomerId: customerId } })) ??
        (sub.metadata?.userId ? await tx.subscription.findUnique({ where: { userId: sub.metadata.userId } }) : null);
      if (!row) {
        console.warn(`[stripe] no local customer for ${event.type} ${event.id}`);
        return;
      }

      // Out of order: ignore events older than the last one applied.
      if (row.lastEventAt && row.lastEventAt > at) return;
      // A different (older) subscription ended: do not touch the current one.
      if (row.stripeSubscriptionId && row.stripeSubscriptionId !== sub.id && event.type === "customer.subscription.deleted") return;

      const item = sub.items.data[0];
      const priceId = item?.price.id ?? null;
      const periodEnd = item?.current_period_end ?? null;
      const deleted = event.type === "customer.subscription.deleted";

      await tx.subscription.update({
        where: { id: row.id },
        data: {
          stripeCustomerId: customerId,
          stripeSubscriptionId: sub.id,
          priceId,
          plan: deleted ? "free" : planFromPriceId(priceId),
          status: deleted ? "canceled" : sub.status,
          currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
          cancelAtPeriodEnd: sub.cancel_at_period_end || sub.cancel_at != null,
          lastEventAt: at,
        },
      });
      return;
    }

    case "invoice.paid":
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const subscriptionId = idOf(invoice.parent?.subscription_details?.subscription);
      if (!subscriptionId) return;

      const row = await tx.subscription.findUnique({ where: { stripeSubscriptionId: subscriptionId } });
      if (!row) return;
      if (row.lastEventAt && row.lastEventAt > at) return;

      if (event.type === "invoice.payment_failed") {
        await tx.subscription.update({ where: { id: row.id }, data: { status: "past_due", lastEventAt: at } });
      } else if (row.status === "past_due" || row.status === "incomplete") {
        await tx.subscription.update({ where: { id: row.id }, data: { status: "active", lastEventAt: at } });
      }
      return;
    }

    default:
      // Other events are stored for idempotency and ignored.
      return;
  }
}
