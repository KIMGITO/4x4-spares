import "server-only";
import { getDb } from "@/server/db";
import { sendPending } from "@/server/notifications/outbox";
import { paystackConfigured } from "@/server/payments/paystack";
import { checkWithPaystack } from "@/server/payments/start";
import { expireQuotes } from "@/server/quotes/close";

const MS_PER_MINUTE = 60_000;
/** Younger payments are still in the customer's hands or on their way by webhook. */
const CHECK_AFTER_MINUTES = 5;
/** Paystack's answer is final long before this. */
const STOP_CHECKING_DAYS = 3;
const MINUTES_PER_DAY = 1440;
const PAYMENTS_PER_RUN = 25;

export interface ScheduledReport {
  readonly paymentsConfirmed: number;
  readonly quotesExpired: number;
  readonly messagesSent: number;
}

/** Every five minutes: catches payments whose webhook never came, closes unanswered quotes, then sends waiting messages. */
export async function runScheduled(now = new Date()): Promise<ScheduledReport> {
  // Payments first, so a quote paid at the last minute is not closed.
  const paymentsConfirmed = await confirmMissed(now);
  const quotesExpired = await expireQuotes(getDb(), now);
  const messagesSent = await sendPending();
  return { paymentsConfirmed, quotesExpired, messagesSent };
}

async function confirmMissed(now: Date): Promise<number> {
  if (!paystackConfigured()) return 0;
  const ago = (minutes: number): Date => new Date(now.getTime() - minutes * MS_PER_MINUTE);
  const open = await getDb().paymentAttempt.findMany({
    // Replaced attempts too: Paystack may still complete them.
    where: { status: { in: ["pending", "failed"] }, accessCode: { not: null }, createdAt: { lt: ago(CHECK_AFTER_MINUTES), gt: ago(STOP_CHECKING_DAYS * MINUTES_PER_DAY) } },
    orderBy: { createdAt: "desc" },
    take: PAYMENTS_PER_RUN,
    select: { reference: true },
  });
  const results = await Promise.allSettled(open.map(({ reference }) => checkWithPaystack(reference)));
  results.forEach((result) => {
    if (result.status === "rejected") console.error("Scheduled payment check failed", result.reason);
  });
  return results.filter((result) => result.status === "fulfilled" && result.value === "paid").length;
}
