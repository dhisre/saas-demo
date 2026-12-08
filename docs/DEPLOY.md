# Deploy (Vercel + Neon)

1. Push the repo to a private Git repository.
2. Import it in Vercel. Framework: Next.js.
3. Set these environment variables in Vercel (never in git):
   `DATABASE_URL`, `DIRECT_URL`, `APP_URL`, `BETTER_AUTH_URL` (both = your production URL), `BETTER_AUTH_SECRET`, the four `STRIPE_*` values, `AI_PROVIDER`, and the optional email, Google and AI keys.
4. Run migrations against the production database: `npm run db:deploy` (with the production `DIRECT_URL`).
5. In Stripe, add a webhook endpoint `https://YOUR-DOMAIN/api/stripe/webhook`. Copy its signing secret to `STRIPE_WEBHOOK_SECRET`.
6. Redeploy and test: sign up, subscribe with a test card, open the billing portal.

## Go-live checklist (real client)
- [ ] Live Stripe keys, live products and prices, live webhook
- [ ] `AI_PROVIDER` set, client's own AI key added
- [ ] `requireEmailVerification: true` and a real email sender
- [ ] Legal pages replaced with real text
- [ ] Demo user removed
- [ ] `npm audit` and dependency security notes checked
