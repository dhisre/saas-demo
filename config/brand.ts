/**
 * All brand text lives here. Change this file to re-brand the app.
 * Colors are CSS variables in app/globals.css (see the :root block).
 */
export const brand = {
  name: "Acme SaaS",
  tagline: "Ship your product faster",
  description: "A starter app with auth, billing and an AI endpoint.",
  // Set to a file in /public (for example "/logo.svg") to show a logo next to the name.
  logoPath: null as string | null,
  domain: "example.com",
  supportEmail: "support@example.com",
  // Placeholder legal entity for the Terms and Privacy pages.
  legalName: "Acme SaaS Ltd.",
} as const;

export type Brand = typeof brand;
