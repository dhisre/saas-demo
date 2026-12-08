import { Client } from "pg";
import { E2E_EMAIL_DOMAIN } from "./constants";

/**
 * Delete test users. Sessions, accounts, subscriptions and usage rows cascade.
 * Uses plain pg because Playwright loads this file as CommonJS, and the generated Prisma client is ESM.
 */
export default async function globalTeardown() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const res = await client.query('DELETE FROM "user" WHERE email LIKE $1', [`%@${E2E_EMAIL_DOMAIN}`]);
    console.log(`[e2e] removed ${res.rowCount ?? 0} test user(s)`);
  } finally {
    await client.end();
  }
}
