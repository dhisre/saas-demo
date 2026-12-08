import Stripe from "stripe";

let client: Stripe | undefined;

/** Server-only Stripe client. Reads the secret key at first use. */
export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  client = new Stripe(key);
  return client;
}
