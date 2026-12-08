# Customize checklist

- [ ] **Brand:** `config/brand.ts` (name, tagline, domain, support email, legal name, optional logo path in `/public`)
- [ ] **Colors and radius:** `:root` block in `app/globals.css`
- [ ] **Fonts:** `app/layout.tsx`
- [ ] **Plans and limits:** `config/plans.ts`. Create a matching price in Stripe and an env var for each paid plan.
- [ ] **Landing copy:** `app/(marketing)/page.tsx`. Write it for the real product. Do not keep demo claims.
- [ ] **Legal pages:** `app/(marketing)/terms` and `privacy`
- [ ] **Emails:** `lib/auth.ts` (text of verify and reset emails), `lib/email/index.ts` (sender)
- [ ] **AI:** `lib/ai/provider.ts`. Set `AI_PROVIDER`. Change the prompt rules and limits in `app/api/ai/generate/route.ts`.
- [ ] **Favicon:** `app/favicon.ico`
- [ ] **Stripe:** products, prices, portal settings, webhook

## Add a plan
1. Add it to `PlanId` and `plans` in `config/plans.ts`, and to `planOrder`.
2. Add its env var to `.env.example` and `lib/env.ts`.
3. Add the plan name to `priceEnv` typing and `paidPlans` if it is paid.

## Rule
Do not write the brand name inside components. Use `brand.name`.
