import type { Metadata } from "next";
import { brand } from "@/config/brand";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
      <p className="rounded-md border border-border bg-muted p-3 text-sm">
        Placeholder text. It is not legal advice. Replace it with terms written for your business before you launch.
      </p>
      <h2 className="pt-4 text-lg font-semibold">Use of the service</h2>
      <p className="text-muted-foreground">
        {brand.legalName} provides {brand.name} as is. You must use it within the law and keep your account details safe.
      </p>
      <h2 className="pt-4 text-lg font-semibold">Payments</h2>
      <p className="text-muted-foreground">
        Subscriptions are billed through Stripe. You can cancel at any time in the billing portal. The cancellation takes effect at the end of
        the paid period.
      </p>
      <h2 className="pt-4 text-lg font-semibold">Contact</h2>
      <p className="text-muted-foreground">Questions: {brand.supportEmail}</p>
    </article>
  );
}
