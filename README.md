# SaaS Starter

A TypeScript SaaS base: accounts, Stripe subscriptions, plan gating, a metered AI endpoint and a usage page.

**Demo defaults:** Stripe runs in test mode. The AI provider is `mock` (no key, no cost). The UI says "Demo mode - simulated AI reply".

## Stack

Next.js 16 (App Router, `proxy.ts`), TypeScript strict, PostgreSQL + Prisma 7, Better Auth, Stripe Checkout + Customer Portal, Tailwind CSS 4, shadcn-style UI components, Zod, Vitest.

## Quick start

1. `npm install`
2. Copy `.env.example` to `.env`. Fill in `DATABASE_URL` (Neon or any Postgres), `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), and the Stripe values (see `docs/STRIPE.md`).
3. `npx prisma migrate dev` (first run creates the tables)
4. `npm run seed` (optional demo user)
5. Run the `stripe listen --events ... --forward-to localhost:3000/api/stripe/webhook` command from `docs/STRIPE.md` and copy the `whsec_...` value to `STRIPE_WEBHOOK_SECRET`
6. `npm run dev`

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke test. Starts the dev server, uses Google Chrome, creates and deletes a test user (`@e2e.test`) in your database |
| `npm run rebrand` | Change brand name, domain, email and accent color (see `docs/CUSTOMIZE.md`) |
| `npm run db:migrate` / `db:deploy` | Prisma migrations (dev / production) |
| `npm run seed` | Create the demo user |

## Where to change things

| Change | File |
|---|---|
| Name, domain, support email, legal name | `config/brand.ts` |
| Colors, radius | `:root` block in `app/globals.css` |
| Plans, prices, limits | `config/plans.ts` (price ids come from env) |
| AI provider | `AI_PROVIDER` env: `mock`, `anthropic`, `openai` |

See `docs/` for setup, Stripe, security and customizing notes.

## Environment variables

See `.env.example`. The app checks them at server start (`lib/env.ts`) and prints one message that lists every wrong value.

## License

Private template. See `LICENSE`.
