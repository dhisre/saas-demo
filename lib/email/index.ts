import { brand } from "@/config/brand";

interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
}

/**
 * One adapter file for email. Uses the Resend REST API.
 * With no RESEND_API_KEY, the email is printed to the server console (demo/dev mode).
 */
export async function sendEmail({ to, subject, text }: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[email:dev] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }

  const from = process.env.EMAIL_FROM || `${brand.name} <noreply@${brand.domain}>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) {
    // Do not leak provider details to callers. Log for the operator.
    console.error("[email] send failed", res.status, await res.text());
    throw new Error("Email send failed");
  }
}
