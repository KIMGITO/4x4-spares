import type { OrderCharges } from "@/lib/orders/price-rows";
import { type OrderStatus, orderNumber } from "@/lib/orders/status";
import { type DateRange, formatDateRange } from "@/server/pricing/calendar";

/** Reads values off a stored order. No database here: pages, messages and payments share these. */

const ISO_DATE_LENGTH = 10;

interface ArrivalColumns {
  readonly arrivesFrom: Date | null;
  readonly arrivesTo: Date | null;
}

type ChargeColumns = Omit<OrderCharges, "itemCount"> & { readonly lines: readonly { readonly quantity: number }[] };

/** The order's stored charges for priceRows(). */
export function orderCharges(order: ChargeColumns): OrderCharges {
  return { ...order, itemCount: order.lines.reduce((total, { quantity }) => total + quantity, 0) };
}

export function arrivalRange(order: ArrivalColumns): DateRange | null {
  if (!order.arrivesFrom || !order.arrivesTo) return null;
  return { from: order.arrivesFrom.toISOString().slice(0, ISO_DATE_LENGTH), to: order.arrivesTo.toISOString().slice(0, ISO_DATE_LENGTH) };
}

/** "3–9 Jan 2027", or undefined before the order is priced. */
export function arrivalText(order: ArrivalColumns): string | undefined {
  const range = arrivalRange(order);
  return range ? formatDateRange(range, { withYear: true }) : undefined;
}

/** Statuses from payment onwards. */
const PAID_STATUSES: ReadonlySet<OrderStatus> = new Set(["paid", "packed", "shipped", "arrived", "cleared", "out_for_delivery", "delivered"]);

export function isPaid(status: OrderStatus): boolean {
  return PAID_STATUSES.has(status);
}

export function numberOf(order: { readonly seq: number }): string {
  return orderNumber(order.seq);
}
