# Setup

## Requirements
- Node.js 22 or newer
- A PostgreSQL database. Neon (free) is the default. Docker is optional (`docker-compose.yml`).
- A Stripe account in test mode (see `STRIPE.md`)

## Steps
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in.
   - `DATABASE_URL`: the Neon **pooled** string. `DIRECT_URL`: the Neon **direct** string. Prisma uses `DIRECT_URL` for migrations. Without a pooler, set only `DATABASE_URL`.
   - `BETTER_AUTH_SECRET`: at least 32 random characters.
     `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
3. `npx prisma migrate dev` creates the tables.
4. `npm run seed` creates a demo user (`demo@example.com`). Change or delete it before you go live.
5. `npm run dev`.

## Notes
- **Emails.** With no `RESEND_API_KEY`, emails (verify, reset) print to the server console. Set `RESEND_API_KEY` and `EMAIL_FROM` to send real email.
- **Email verification** is off by default so demo users can sign in at once. Set `requireEmailVerification: true` in `lib/auth.ts` for real clients.
- **SSL warning from `pg`.** To remove it, add `sslmode=verify-full` to the database URLs.
- **Neon sleeps.** A free Neon database may take a few seconds to wake. If a command fails with `P1001`, run it again.
- **Prisma version.** Prisma is pinned to 7. Do not upgrade to 8 until Better Auth supports it.
