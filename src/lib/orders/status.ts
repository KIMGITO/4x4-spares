/**
 * Order lifecycle (flows.md, Order lifecycle and Track an order). Only the moves listed here are
 * possible; src/server/orders/transition.ts applies them.
 */
export const ORDER_STATUSES = [
  "awaiting_quote",
  "awaiting_approval",
  "awaiting_payment",
  "paid",
  "packed",
  "shipped",
  "arrived",
  "cleared",
  "out_for_delivery",
  "delivered",
  "declined",
  "expired",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Shipment steps after payment, in order. */
const DUBAI_STEPS: readonly OrderStatus[] = ["paid", "packed", "shipped", "arrived", "cleared", "out_for_delivery", "delivered"];
/** Items already in Nairobi stock only take the local leg. */
const NAIROBI_STEPS: readonly OrderStatus[] = ["paid", "out_for_delivery", "delivered"];

const BEFORE_PAYMENT: Partial<Record<OrderStatus, readonly OrderStatus[]>> = {
  awaiting_quote: ["awaiting_approval", "cancelled"],
  awaiting_approval: ["paid", "declined", "expired"],
  awaiting_payment: ["paid", "cancelled"],
};

/** Payment and shipment steps an order goes through, from "paid" to "delivered". */
export function shipmentSteps(shipsFromDubai: boolean): readonly OrderStatus[] {
  return shipsFromDubai ? DUBAI_STEPS : NAIROBI_STEPS;
}

export function canMove(from: OrderStatus, to: OrderStatus, shipsFromDubai: boolean): boolean {
  if (BEFORE_PAYMENT[from]) return BEFORE_PAYMENT[from].includes(to);
  const steps = shipmentSteps(shipsFromDubai);
  const position = steps.indexOf(from);
  return position >= 0 && steps[position + 1] === to;
}

/** "4PC-10492", as in the designs. */
export function orderNumber(seq: number): string {
  return `4PC-${seq}`;
}

/** "Q-2041", as in the designs. */
export function quoteNumber(seq: number): string {
  return `Q-${seq}`;
}
