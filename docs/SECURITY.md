# Security notes

- **Webhook:** raw body + signature check, Node runtime, idempotent insert-first.
- **Plan checks** run on the server (`lib/plan.ts`: `requirePlan` for pages, `requirePlanApi` for routes). `proxy.ts` only checks that a session cookie exists.
- **Data access:** every query filters by the session user id.
- **AI route** order: session, plan, per-minute limit, monthly quota, input validation, provider call, usage record. Provider errors are logged, never sent to the client.
- **Secrets:** server only. No `NEXT_PUBLIC_` secrets. `.env` is git-ignored. CI runs gitleaks.
- **Headers:** set in `next.config.ts`. The CSP allows inline scripts because Next.js needs them without nonces. For a stricter policy, add nonces in `proxy.ts`.
- **Auth rate limit:** Better Auth's limiter is in memory per server instance. Use shared storage on multi-instance hosting.
- **Known audit item:** `npm audit` reports a ReDoS advisory in `effect`, used by the Prisma CLI config loader (build tool, not user-facing runtime). Re-check before each delivery. CI fails only on critical.
- **Legal pages** are placeholders and are not legal advice.
