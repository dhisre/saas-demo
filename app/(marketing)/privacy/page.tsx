import type { Metadata } from "next";
import { brand } from "@/config/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="rounded-md border border-border bg-muted p-3 text-sm">
        Placeholder text. It is not legal advice. Privacy law (GDPR and others) is your duty as the operator. Replace this page before you
        launch.
      </p>
      <h2 className="pt-4 text-lg font-semibold">Data we store</h2>
      <p className="text-muted-foreground">
        Your name, email address, a hashed password, your subscription status, and a record of AI requests (route and token counts).
      </p>
      <h2 className="pt-4 text-lg font-semibold">Payments</h2>
      <p className="text-muted-foreground">
        Card details go to Stripe. {brand.name} never sees or stores your card number.
      </p>
      <h2 className="pt-4 text-lg font-semibold">Contact</h2>
      <p className="text-muted-foreground">{brand.supportEmail}</p>
    </article>
  );
}
