"use server";

import { refresh } from "next/cache";
import { type ActionResult, fail, OK } from "@/lib/action-result";
import { toCountryCode } from "@/lib/countries";
import { type PaymentProgress, startPaymentSchema, type StartPaymentResult } from "@/lib/orders/payment";
import { LIMITS, requestIp, takeRateLimit } from "@/server/auth/limits";
import { getDb } from "@/server/db";
import { afterPayment } from "@/server/payments/after-payment";
import { payableOrderId } from "@/server/payments/payable";
import { paymentProgress, startPayment } from "@/server/payments/start";
import { declineQuote } from "@/server/quotes/close";

/** Pay button on the payment step and on a quote. */
export async function startOrderPayment(country: string, ref: unknown, input: unknown): Promise<StartPaymentResult> {
  const request = startPaymentSchema.safeParse(input);
  const orderId = await payableOrderId(toCountryCode(country), ref);
  if (!request.success || !orderId) return { kind: "error", error: "We could not find this order. Sign in again, then retry." };
  if (!(await takeRateLimit(`pay:ip:${await requestIp()}`, LIMITS.paymentsPerIp))) return { kind: "error", error: "Too many payment attempts. Wait 15 minutes and try again." };
  const result = await startPayment(orderId, request.data.channel, request.data.shownTotalMinor);
  if (result.kind === "paid") afterPayment();
  return result;
}

/** Asked every few seconds while the customer pays. `ask` also checks with Paystack, in case its webhook is late. */
export async function checkOrderPayment(country: string, ref: unknown, ask: boolean): Promise<PaymentProgress> {
  const orderId = await payableOrderId(toCountryCode(country), ref);
  if (!orderId) return "closed";
  const progress = await paymentProgress(orderId, ask === true);
  if (progress === "paid" && ask) afterPayment();
  return progress;
}

/** Decline button on a quote (C-15). The page then shows the quote as closed. */
export async function declineQuoteAction(country: string, token: unknown): Promise<ActionResult> {
  const orderId = await payableOrderId(toCountryCode(country), { kind: "quote", token });
  if (!orderId || typeof token !== "string") return fail("We could not find this quote.");
  // Money may already be on its way: check before closing.
  if ((await paymentProgress(orderId, true)) === "paid") return fail("This quote has already been paid, so it cannot be declined.");
  await declineQuote(getDb(), token);
  refresh();
  return OK;
}
