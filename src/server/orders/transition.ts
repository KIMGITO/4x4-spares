import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { canMove, type OrderStatus } from "@/lib/orders/status";

/** The parts of the database client these functions use; a transaction or the client itself. */
export type OrderDb = Pick<Prisma.TransactionClient, "order" | "orderEvent">;

export interface OrderMove {
  readonly orderId: string;
  readonly to: OrderStatus;
  /** Reason or detail for the order history (staff only). */
  readonly note?: string;
  /** Staff member; leave out when the customer or the system does it. */
  readonly actor?: { readonly id: string; readonly name: string };
}

/**
 * The only way an order changes status. Returns false, and writes nothing, when the rules do not
 * allow the move or another request changed the order first. Call it inside the transaction that
 * makes the related changes (stock, payment, quote).
 */
export async function moveOrder(db: OrderDb, { orderId, to, note, actor }: OrderMove): Promise<boolean> {
  const order = await db.order.findUnique({ where: { id: orderId }, select: { status: true, shipsFromDubai: true } });
  if (!order || !canMove(order.status, to, order.shipsFromDubai)) return false;
  // Matching on the status we read makes this a compare-and-set: the second of two requests updates nothing.
  const { count } = await db.order.updateMany({
    where: { id: orderId, status: order.status },
    data: { status: to, ...(to === "paid" ? { paidAt: new Date() } : {}) },
  });
  if (count === 0) return false;
  await db.orderEvent.create({
    data: { orderId, fromStatus: order.status, toStatus: to, note, actorId: actor?.id, actorName: actor?.name },
  });
  return true;
}
