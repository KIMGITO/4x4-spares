import "server-only";
import type { CountryCode } from "@/lib/countries";
import type { OrderCharges } from "@/lib/orders/price-rows";
import { type OrderStatus, orderNumber } from "@/lib/orders/status";
import { getDb } from "@/server/db";
import { type DateRange, formatDateRange } from "@/server/pricing/calendar";

/** Customer reads. The user id always comes from requireCustomer(), so customers only see their own orders. */

const ORDER_INCLUDE = {
  lines: { orderBy: { sortOrder: "asc" } },
  events: { orderBy: { at: "asc" } },
  shipment: true,
  payments: { orderBy: { createdAt: "desc" } },
  quote: true,
} as const;

const ISO_DATE_LENGTH = 10;

function findOrder(where: { readonly id: string; readonly userId: string; readonly countryCode: CountryCode }) {
  return getDb().order.findFirst({ where, include: ORDER_INCLUDE });
}
export type OrderRecord = NonNullable<Awaited<ReturnType<typeof findOrder>>>;

/** Postgres rejects anything that is not a UUID, so odd ids in the address are "not found", not an error. */
export function isUuid(value: string): boolean {
  // Matches "3f1c1f6e-5a43-4e0c-9b51-0d7a5a6d1c11"; rejects "nope" and "3f1c1f6e".
  // https://regex101.com/?regex=%5E%5B%5Cda-f%5D%7B8%7D%28-%5B%5Cda-f%5D%7B4%7D%29%7B3%7D-%5B%5Cda-f%5D%7B12%7D%24&testString=3f1c1f6e-5a43-4e0c-9b51-0d7a5a6d1c11
  return /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);
}

/** One of this customer's orders, or null (also for someone else's). */
export async function getMyOrder(userId: string, country: CountryCode, orderId: string): Promise<OrderRecord | null> {
  return isUuid(orderId) ? findOrder({ id: orderId, userId, countryCode: country }) : null;
}

type ChargeColumns = Pick<
  OrderRecord,
  "itemsMinor" | "shippingMinor" | "dutyVatMinor" | "clearingMinor" | "deliveryMinor" | "discountMinor" | "totalMinor" | "shipsFromDubai" | "methodName" | "chargeableGrams" | "isPickup" | "town"
> & { readonly lines: readonly { readonly quantity: number }[] };

/** The order's stored charges for priceRows(). */
export function orderCharges(order: ChargeColumns): OrderCharges {
  return { ...order, itemCount: order.lines.reduce((total, { quantity }) => total + quantity, 0) };
}

export function arrivalRange(order: Pick<OrderRecord, "arrivesFrom" | "arrivesTo">): DateRange | null {
  if (!order.arrivesFrom || !order.arrivesTo) return null;
  return { from: order.arrivesFrom.toISOString().slice(0, ISO_DATE_LENGTH), to: order.arrivesTo.toISOString().slice(0, ISO_DATE_LENGTH) };
}

/** "3–9 Jan 2027", or undefined before the order is priced. */
export function arrivalText(order: Pick<OrderRecord, "arrivesFrom" | "arrivesTo">): string | undefined {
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
