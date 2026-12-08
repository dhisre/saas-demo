# Stripe setup (test mode)

1. In the Stripe dashboard, switch to **Test mode**.
2. Create two products with a monthly recurring price each: Starter and Pro. Copy each `price_...` id to `STRIPE_PRICE_STARTER` and `STRIPE_PRICE_PRO`.
3. Copy the test secret key to `STRIPE_SECRET_KEY`.
4. Turn on the Customer Portal: Settings > Billing > Customer portal. Allow plan changes and cancellation.
5. Local webhook: run the command below. The current Stripe CLI needs `--events`. Copy the printed `whsec_...` to `STRIPE_WEBHOOK_SECRET`.

   ```
   stripe listen --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,invoice.paid,invoice.payment_failed --forward-to localhost:3000/api/stripe/webhook
   ```
6. Test card: `4242 4242 4242 4242`, any future date, any CVC.

## How billing works

- Subscribe button -> `POST /api/stripe/checkout` -> Stripe hosted page.
- The **webhook is the source of truth**. The success page changes nothing in the database.
- Route `app/api/stripe/webhook/route.ts` reads the raw body, verifies the signature, then calls `lib/stripe-webhook.ts`.
- Each event id is inserted into `stripe_event` in the same transaction as the work. A repeated event does nothing.
- Events older than the last applied one are ignored (`Subscription.lastEventAt`).
- Handled events: `checkout.session.completed`, `customer.subscription.created|updated|deleted`, `invoice.paid`, `invoice.payment_failed`.

## Go live

1. Create the same products and prices in live mode.
2. Create a live webhook endpoint for `https://YOUR-DOMAIN/api/stripe/webhook` with the events above.
3. Set live values for the four Stripe env vars on the host.
