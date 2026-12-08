import Link from "next/link";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";

const parts = [
  { title: "Accounts", text: "Email and password sign-up, email verification, password reset. Google login turns on with two env vars." },
  { title: "Billing", text: "Stripe Checkout to subscribe, Stripe Customer Portal to change plan or cancel. A signed, idempotent webhook keeps the database in sync." },
  { title: "Plan gating", text: "Pages and API routes check the plan on the server, not only in the interface." },
  { title: "AI endpoint", text: "One route with rate limit, monthly quota and usage records. A mock provider runs with no key. Anthropic and OpenAI are one env var away." },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-20 sm:py-28">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{brand.tagline}</h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          {brand.name} is a working SaaS base: sign in, subscribe with a test card, call a metered endpoint, and watch your usage fill in.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/signup">Create a demo account</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/pricing">See the plans</Link>
          </Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          This is a demo. Payments run in Stripe test mode and the AI reply is simulated.
        </p>
      </section>

      <section className="border-t border-border py-14">
        <h2 className="text-2xl font-semibold tracking-tight">What is in it</h2>
        <dl className="mt-8 divide-y divide-border">
          {parts.map((p) => (
            <div key={p.title} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-8">
              <dt className="font-medium">{p.title}</dt>
              <dd className="text-muted-foreground">{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
