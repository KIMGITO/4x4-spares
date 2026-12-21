import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { quoteOpen } from "@/lib/orders/quote";
import { moveOrder } from "@/server/orders/transition";

const MS_PER_MINUTE = 60_000;
/** A payment started this recently may still go through, so its quote is left for the next run. */
const PAYMENT_GRACE_MINUTES = 30;

/** The customer said no: the request closes and nothing was charged (C-15). False when it was already closed or expired. */
export async function declineQuote(db: PrismaClient, token: string, now = new Date()): Promise<boolean> {
  const quote = await db.quote.findUnique({ where: { token } });
  if (!quote || !quoteOpen(quote, now)) return false;
  return db.$transaction(async (tx) => {
    const moved = await moveOrder(tx, { orderId: quote.orderId, to: "declined", note: "Declined by the customer" });
    if (moved) await tx.quote.update({ where: { orderId: quote.orderId }, data: { respondedAt: now } });
    return moved;
  });
}

/** Closes quotes with no answer after 48 hours. The quote page refuses them from that moment too, so nothing depends on when this runs. */
export async function expireQuotes(db: PrismaClient, now = new Date()): Promise<number> {
  const recent = new Date(now.getTime() - PAYMENT_GRACE_MINUTES * MS_PER_MINUTE);
  const due = await db.quote.findMany({
    where: { expiresAt: { lte: now }, order: { status: "awaiting_approval", payments: { none: { status: "pending", createdAt: { gt: recent } } } } },
    select: { orderId: true },
  });
  const closed = await Promise.all(due.map(({ orderId }) => moveOrder(db, { orderId, to: "expired", note: "No answer within 48 hours" })));
  return closed.filter(Boolean).length;
}
