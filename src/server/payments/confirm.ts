import "server-only";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { formatMoney } from "@/lib/money";
import { orderNumber } from "@/lib/orders/status";
import { paidMessage, queueMessage } from "@/server/notifications/messages";
import { arrivalText, orderCharges } from "@/server/orders/order-data";
import { moveOrder } from "@/server/orders/transition";
import type { Charge } from "./charge";

/** The only currency the store charges in. */
const CURRENCY = "KES";

export type ConfirmOutcome = "paid" | "duplicate" | "flagged" | "failed" | "open" | "unknown";

type Tx = Prisma.TransactionClient;

/**
 * The only place an order becomes Paid. The webhook, the customer's return from Paystack and the
 * scheduled check all call it, in any order and any number of times. Money that does not match an
 * unpaid order is recorded and flagged for staff; it never changes the order by itself.
 */
export async function confirmPayment(db: PrismaClient, charge: Charge): Promise<ConfirmOutcome> {
  const known = await db.paymentAttempt.findUnique({ where: { reference: charge.reference }, select: { orderId: true } });
  if (!known) return "unknown";
  if (charge.state === "open") return "open";
  return db.$transaction(async (tx) => {
    // One confirmation at a time per order: the second waits here, then sees the first one's result.
    await tx.$queryRaw`select id from "order" where id = ${known.orderId}::uuid for update`;
    const attempt = await tx.paymentAttempt.findUniqueOrThrow({ where: { reference: charge.reference } });
    if (attempt.status === "succeeded" || attempt.status === "flagged") return "duplicate";
    if (charge.state === "failed") {
      await settle(tx, attempt.id, "failed", charge, charge.reason ?? "Payment was not completed");
      return "failed";
    }
    if (charge.currency !== CURRENCY || charge.amountMinor !== attempt.amountMinor) {
      return flag(tx, attempt, charge, `Payment does not match: received ${charge.currency} ${charge.amountMinor / 100}, expected ${formatMoney(attempt.amountMinor)}`);
    }
    if (!(await moveOrder(tx, { orderId: attempt.orderId, to: "paid", note: charge.receipt ? `Paystack ${charge.receipt}` : undefined }))) {
      return flag(tx, attempt, charge, `Extra payment of ${formatMoney(charge.amountMinor)} received: refund it or contact the customer`);
    }
    // The order may have been priced again after this payment started; at most one attempt is open.
    await tx.paymentAttempt.updateMany({ where: { orderId: attempt.orderId, status: "pending", id: { not: attempt.id } }, data: { status: "failed", reason: "Order already paid", settledAt: new Date() } });
    await settle(tx, attempt.id, "succeeded", charge);
    await afterPaid(tx, attempt.orderId, charge);
    return "paid";
  });
}

async function settle(tx: Tx, id: string, status: "succeeded" | "failed" | "flagged", charge: Charge, reason: string | null = null): Promise<void> {
  await tx.paymentAttempt.update({ where: { id }, data: { status, receipt: charge.receipt, reason, settledAt: new Date() } });
}

async function flag(tx: Tx, attempt: { readonly id: string; readonly orderId: string }, charge: Charge, reason: string): Promise<"flagged"> {
  await settle(tx, attempt.id, "flagged", charge, reason);
  await addAttention(tx, attempt.orderId, [reason]);
  return "flagged";
}

async function addAttention(tx: Tx, orderId: string, notes: readonly string[]): Promise<void> {
  if (notes.length === 0) return;
  const { needsAttention } = await tx.order.findUniqueOrThrow({ where: { id: orderId }, select: { needsAttention: true } });
  await tx.order.update({ where: { id: orderId }, data: { needsAttention: [needsAttention, ...notes].filter(Boolean).join(". ") } });
}

async function afterPaid(tx: Tx, orderId: string, charge: Charge): Promise<void> {
  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { lines: { orderBy: { productId: "asc" } } } });
  const soldOut = await takeStock(tx, order.lines);
  const priceNote = charge.amountMinor === order.totalMinor ? [] : [`Paid ${formatMoney(charge.amountMinor)} at an earlier price; the order total is ${formatMoney(order.totalMinor)}`];
  await addAttention(tx, orderId, [...priceNote, ...(soldOut.length > 0 ? [`Sold out after payment: ${soldOut.join(", ")}`] : [])]);
  const message = paidMessage({ ...orderCharges(order), ...order, number: orderNumber(order.seq), arrives: arrivalText(order) }, charge.amountMinor, charge.receipt);
  await queueMessage(tx, order, message);
}

/**
 * Takes the ordered units off stock; returns the names of items that had just sold out. Runs one
 * line at a time, in product order, so two payments can never lock each other out.
 */
async function takeStock(tx: Tx, lines: readonly { readonly productId: string | null; readonly name: string; readonly quantity: number; readonly needsQuote: boolean }[]): Promise<readonly string[]> {
  return lines.reduce<Promise<readonly string[]>>(async (previous, { productId, name, quantity, needsQuote }) => {
    const soldOut = await previous;
    if (!productId) return soldOut;
    const { count } = await tx.product.updateMany({ where: { id: productId, stockQty: { gte: quantity } }, data: { stockQty: { decrement: quantity } } });
    // Quoted items may be ordered in specially, so having none in stock is expected.
    return count === 0 && !needsQuote ? [...soldOut, name] : soldOut;
  }, Promise.resolve([]));
}
