import "server-only";
import { z } from "zod";
import type { PaymentChannel } from "@/lib/orders/payment";
import { type Charge, toCharge } from "./charge";

/** Paystack over HTTPS (no SDK, Workers-friendly). M-Pesa and card only (CLAUDE.md section 3). */

const LIVE_API = "https://api.paystack.co";
const HTTP_NOT_FOUND = 404;
const HTTP_BAD_REQUEST = 400;
const CHANNELS: Readonly<Record<PaymentChannel, string>> = { mpesa: "mobile_money", card: "card" };

export class PaystackError extends Error {
  constructor(detail: string) {
    super(`Paystack: ${detail}`);
    this.name = "PaystackError";
  }
}

export function paystackSecret(): string | null {
  return process.env.PAYSTACK_SECRET_KEY || null;
}

/** Without a key the payment page says payment is not available yet; nothing is ever marked paid. */
export function paystackConfigured(): boolean {
  return paystackSecret() !== null;
}

/** PAYSTACK_API_URL points the browser tests at a stand-in; production always uses Paystack itself. */
function apiUrl(path: string): string {
  const base = process.env.NODE_ENV === "production" ? LIVE_API : (process.env.PAYSTACK_API_URL ?? LIVE_API);
  return `${base}${path}`;
}

async function call(path: string, init?: { readonly method: "POST"; readonly body: string }): Promise<{ readonly status: number; readonly json: unknown }> {
  const secret = paystackSecret();
  if (!secret) throw new PaystackError("PAYSTACK_SECRET_KEY is not set");
  const response = await fetch(apiUrl(path), { ...init, headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, cache: "no-store" });
  const json: unknown = await response.json().catch(() => null);
  return { status: response.status, json };
}

const initialized = z.object({ data: z.object({ access_code: z.string().min(1) }) });

interface PaymentRequest {
  readonly email: string;
  readonly amountMinor: number;
  readonly reference: string;
  readonly channel: PaymentChannel;
  readonly orderNumber: string;
}

/** Opens a transaction for exactly this amount and channel; the access code opens Paystack's popup. */
export async function initializePayment({ email, amountMinor, reference, channel, orderNumber }: PaymentRequest): Promise<string> {
  const { status, json } = await call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email, amount: amountMinor, currency: "KES", reference, channels: [CHANNELS[channel]], metadata: { order: orderNumber } }),
  });
  const parsed = initialized.safeParse(json);
  if (!parsed.success) throw new PaystackError(`could not start the payment (HTTP ${status})`);
  return parsed.data.data.access_code;
}

/** What Paystack says about a payment now; null when it does not know the reference. */
export async function verifyPayment(reference: string): Promise<Charge | null> {
  const { status, json } = await call(`/transaction/verify/${encodeURIComponent(reference)}`);
  if (status === HTTP_NOT_FOUND || status === HTTP_BAD_REQUEST) return null;
  const charge = toCharge((json as { readonly data?: unknown } | null)?.data);
  if (!charge) throw new PaystackError(`unreadable answer for ${reference} (HTTP ${status})`);
  return charge;
}
