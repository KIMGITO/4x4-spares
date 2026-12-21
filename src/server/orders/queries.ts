import "server-only";
import type { CountryCode } from "@/lib/countries";
import { getDb } from "@/server/db";

/** Customer reads. The user id always comes from requireCustomer(), so customers only see their own orders. */

const ORDER_INCLUDE = {
  lines: { orderBy: { sortOrder: "asc" } },
  events: { orderBy: { at: "asc" } },
  shipment: true,
  payments: { orderBy: { createdAt: "desc" } },
  quote: true,
} as const;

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

/** The order behind a tracking link. toPublicTracking() decides what of it may be shown. */
export async function getOrderByTrackingToken(country: CountryCode, trackingToken: string) {
  return getDb().order.findFirst({
    where: { trackingToken, countryCode: country },
    select: {
      seq: true, status: true, shipsFromDubai: true, isPickup: true, town: true, contactName: true, methodCode: true, methodName: true, chargeableGrams: true,
      legs: true, arrivesFrom: true, arrivesTo: true, shipment: true,
      events: { orderBy: { at: "asc" }, select: { toStatus: true, at: true } },
      lines: { orderBy: { sortOrder: "asc" }, select: { id: true, name: true, imageUrl: true, quantity: true } },
    },
  });
}

/** This customer's orders, newest first. */
export async function listMyOrders(userId: string, country: CountryCode) {
  return getDb().order.findMany({
    where: { userId, countryCode: country },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, seq: true, status: true, shipsFromDubai: true, isPickup: true, totalMinor: true, createdAt: true,
      quote: { select: { token: true, expiresAt: true } },
      lines: { orderBy: { sortOrder: "asc" }, select: { quantity: true, imageUrl: true, name: true } },
    },
  });
}
export type OrderSummary = Awaited<ReturnType<typeof listMyOrders>>[number];
