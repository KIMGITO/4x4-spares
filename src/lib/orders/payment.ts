import { z } from "zod";

export const PAYMENT_CHANNELS = ["mpesa", "card"] as const;
export type PaymentChannel = (typeof PAYMENT_CHANNELS)[number];

export const CHANNEL_LABELS: Readonly<Record<PaymentChannel, string>> = { mpesa: "M-Pesa", card: "Card" };

/** Sent by the Pay button. The total is only compared with the server's, never used (C-13). */
export const startPaymentSchema = z.object({ channel: z.enum(PAYMENT_CHANNELS), shownTotalMinor: z.number().int() });

/** Answer to the Pay button. */
export type StartPaymentResult =
  | { readonly kind: "ready"; readonly accessCode: string }
  /** Already paid, perhaps in another tab. */
  | { readonly kind: "paid" }
  /** The price hold ended and the total moved: nothing is charged until the customer sees it. */
  | { readonly kind: "price_changed"; readonly totalMinor: number }
  | { readonly kind: "error"; readonly error: string };

export type PaymentProgress = "paid" | "waiting" | "failed" | "closed";
