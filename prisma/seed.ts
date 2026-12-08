import "dotenv/config";
import { auth } from "../lib/auth";
import { db } from "../lib/db";

// Demo values for local use only. Change them or delete this user before going live.
const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "demo-password-123";

async function main() {
  const existing = await db.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (existing) {
    console.log(`Demo user already exists: ${DEMO_EMAIL}`);
    return;
  }
  await auth.api.signUpEmail({ body: { name: "Demo User", email: DEMO_EMAIL, password: DEMO_PASSWORD } });
  console.log(`Created demo user ${DEMO_EMAIL}. Subscribe with a Stripe test card to unlock paid pages.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
