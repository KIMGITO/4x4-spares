import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { newToken } from "./token";
import { moveOrder } from "./transition";

type Tx = Prisma.TransactionClient;

/** Paid but not yet delivered: the store still needs the name, phone and address. */
const UNDER_WAY = ["paid", "packed", "shipped", "arrived", "cleared", "out_for_delivery"] as const;
const MS_PER_MINUTE = 60_000;
const PAYMENT_GRACE_MINUTES = 30;

/** Why an account cannot be deleted yet, or null when it can (Q-14). */
export async function deletionBlockedBy(db: Pick<Tx, "order">, userId: string, now = new Date()): Promise<"order" | "payment" | null> {
  if (await db.order.count({ where: { userId, status: { in: [...UNDER_WAY] } } })) return "order";
  const recent = new Date(now.getTime() - PAYMENT_GRACE_MINUTES * MS_PER_MINUTE);
  const paying = await db.order.count({ where: { userId, status: { in: ["awaiting_payment", "awaiting_approval"] }, payments: { some: { status: "pending", createdAt: { gt: recent } } } } });
  return paying ? "payment" : null;
}

/**
 * Before an account is deleted: closes unpaid orders and strips every order of name, phone, email and
 * address. Items, amounts, dates, town and payment reference stay for tax and accounting (Q-14).
 */
export async function anonymiseOrders(tx: Tx, userId: string): Promise<void> {
  const orders = await tx.order.findMany({ where: { userId }, select: { id: true, status: true } });
  const note = "Customer deleted their account";
  await Promise.all(
    orders.flatMap(({ id, status }) => {
      if (status === "awaiting_approval") return [moveOrder(tx, { orderId: id, to: "declined", note })];
      return status === "awaiting_payment" || status === "awaiting_quote" ? [moveOrder(tx, { orderId: id, to: "cancelled", note })] : [];
    }),
  );
  // Messages hold the phone number and email they were sent to.
  await tx.notification.deleteMany({ where: { orderId: { in: orders.map(({ id }) => id) } } });
  await Promise.all(
    orders.map(({ id }) =>
      tx.order.update({ where: { id }, data: { contactName: null, phoneNumber: null, email: null, addressDetails: null, landmark: null, userId: null, trackingToken: newToken() } }),
    ),
  );
}
