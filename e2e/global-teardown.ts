import { db } from "../lib/db";
import { E2E_EMAIL_DOMAIN } from "./constants";

/** Delete test users. Sessions, accounts, subscriptions and usage cascade. */
export default async function globalTeardown() {
  try {
    const { count } = await db.user.deleteMany({ where: { email: { endsWith: `@${E2E_EMAIL_DOMAIN}` } } });
    console.log(`[e2e] removed ${count} test user(s)`);
  } finally {
    await db.$disconnect();
  }
}
