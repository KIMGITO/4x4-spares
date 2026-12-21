import { z } from "zod";

/** A Paystack transaction, reduced to what decides whether an order is paid. */
export interface Charge {
  readonly reference: string;
  /** "open" can still succeed: Paystack's "abandoned" and "ongoing" are not final. */
  readonly state: "succeeded" | "failed" | "open";
  readonly amountMinor: number;
  readonly currency: string;
  /** M-Pesa receipt code, or Paystack's transaction id for a card. */
  readonly receipt?: string;
  /** Why it failed, in Paystack's words. */
  readonly reason?: string;
}

/** `data` of a webhook event and of GET /transaction/verify. */
const transactionSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  reference: z.string(),
  status: z.string(),
  amount: z.number().int(),
  currency: z.string(),
  receipt_number: z.string().nullish(),
  gateway_response: z.string().nullish(),
});

const FINAL_STATES: Readonly<Record<string, Charge["state"]>> = { success: "succeeded", failed: "failed" };

export function toCharge(data: unknown): Charge | null {
  const parsed = transactionSchema.safeParse(data);
  if (!parsed.success) return null;
  const { id, reference, status, amount, currency, receipt_number: receipt, gateway_response: answer } = parsed.data;
  const state = FINAL_STATES[status] ?? "open";
  return {
    reference,
    state,
    amountMinor: amount,
    currency,
    receipt: receipt || (id === undefined ? undefined : String(id)),
    reason: state === "failed" ? (answer ?? undefined) : undefined,
  };
}
