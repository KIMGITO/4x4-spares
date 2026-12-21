import "server-only";
import { canLogInsteadOfSending, logDelivery } from "./dev-delivery";

/** Outgoing email through Resend (sign-in links, and order emails from the outbox). */
export interface EmailMessage {
  readonly to: string;
  readonly subject: string;
  /** Plain text. */
  readonly text: string;
  /** Formatted version, for order emails. */
  readonly html?: string;
}

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("Email is not configured: set RESEND_API_KEY and EMAIL_FROM.");
    this.name = "EmailNotConfiguredError";
  }
}

export class EmailFailedError extends Error {
  constructor(status: number) {
    super(`Resend did not accept the email (HTTP ${status}).`);
    this.name = "EmailFailedError";
  }
}

const RESEND_URL = "https://api.resend.com/emails";

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail({ to, subject, text, html }: EmailMessage): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (canLogInsteadOfSending()) return logDelivery("Email", to, `${subject}\n\n${text}`);
    throw new EmailNotConfiguredError();
  }
  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, html }),
  });
  if (!response.ok) throw new EmailFailedError(response.status);
}
