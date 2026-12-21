import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { CountryCode } from "@/lib/countries";
import type { Delivery, placeOrderSchema } from "@/lib/schemas/checkout";
import type { Customer } from "@/server/auth/customer";
import { LIMITS, takeRateLimit } from "@/server/auth/limits";
import { getDb } from "@/server/db";
import { type DateRange, type IsoDate, todayIn } from "@/server/pricing/calendar";
import { getPricingRules } from "@/server/pricing/load";
import type { PricingRules } from "@/server/pricing/rules";
import type { z } from "zod";
import { type BasketLine, loadBasket } from "./basket";
import { checkoutOptions, type PayableOptions } from "./checkout-options";
import { type Destination, destinationName, zoneFor } from "./delivery-view";
import { newToken } from "./token";

type PlaceOrder = z.output<typeof placeOrderSchema>;
export type PlaceOrderResult = { readonly ok: true; readonly orderId: string; readonly mode: "pay" | "quote" } | { readonly ok: false; readonly error: string };

interface Contact {
  readonly destination: Destination;
  readonly contactName: string;
  readonly phoneNumber: string;
  readonly addressDetails?: string;
  readonly landmark?: string | null;
}

const MS_PER_MINUTE = 60_000;
/** Prisma: a unique value already exists. */
const UNIQUE_VIOLATION = "P2002";

export function toDbDate(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function failed(error: string): PlaceOrderResult {
  return { ok: false, error };
}

/** The delivery form as stored on the order. A saved address must belong to this customer. */
async function contactFor(delivery: Delivery, customer: Customer, country: CountryCode): Promise<Contact | null> {
  if (delivery.kind === "pickup") {
    return { destination: { kind: "pickup", zoneId: delivery.zoneId }, contactName: delivery.recipientName, phoneNumber: delivery.phone };
  }
  if (delivery.kind === "new") {
    const { town, recipientName, phone, details, landmark } = delivery;
    return { destination: { kind: "town", town }, contactName: recipientName, phoneNumber: phone, addressDetails: details, landmark };
  }
  const address = await getDb().address.findFirst({ where: { id: delivery.addressId, userId: customer.id, countryCode: country } });
  if (!address) return null;
  const { town, recipientName, phoneNumber, details, landmark } = address;
  return { destination: { kind: "town", town }, contactName: recipientName, phoneNumber, addressDetails: details, landmark };
}

/** Prices, dates and the locked exchange rate as order columns. Also used when an unpaid order is priced again. */
export function pricedColumns(options: PayableOptions, rules: PricingRules, now: Date) {
  const { price, method, arrival, legs } = options;
  return {
    methodCode: method?.code ?? null,
    methodName: method?.name ?? null,
    itemsMinor: price.itemsMinor,
    shippingMinor: price.shipping?.costMinor ?? 0,
    dutyVatMinor: price.dutyVatMinor,
    clearingMinor: price.clearingMinor,
    deliveryMinor: price.deliveryMinor,
    discountMinor: price.discountMinor,
    totalMinor: price.totalMinor,
    chargeableGrams: price.shipping?.chargeableGrams ?? null,
    exchangeRate: rules.exchangeRate,
    priceHeldUntil: new Date(now.getTime() + rules.priceLockMinutes * MS_PER_MINUTE),
    ...arrivalColumns(arrival),
    legs: legs.map(({ key, label, days }) => ({ key, label, days: { min: days.min, max: days.max } })),
  };
}

export function arrivalColumns(arrival: DateRange): { readonly arrivesFrom: Date; readonly arrivesTo: Date } {
  return { arrivesFrom: toDbDate(arrival.from), arrivesTo: toDbDate(arrival.to) };
}

function lineColumns(line: BasketLine, index: number, quoteProductIds: readonly string[]): Prisma.OrderLineCreateWithoutOrderInput {
  const needsQuote = quoteProductIds.includes(line.productId);
  return {
    productId: line.productId,
    name: line.name,
    sku: line.sku,
    href: line.href,
    imageUrl: line.imageUrl,
    quantity: line.quantity,
    unitPriceMinor: needsQuote ? null : line.unitPriceMinor,
    stockLocation: line.stockLocation,
    needsQuote,
    sortOrder: index,
  };
}

/**
 * Turns the cart into an order: Awaiting payment with its final price, or Awaiting quote with
 * nothing to pay (flows.md, Checkout steps 4 and 5). Everything except ids and quantities is read
 * here, never taken from the browser.
 */
export async function placeOrder(customer: Customer, country: CountryCode, input: PlaceOrder): Promise<PlaceOrderResult> {
  const db = getDb();
  const existing = await findByRequest(input.requestId, customer.id);
  if (existing) return existing;
  if (!(await takeRateLimit(`order:user:${customer.id}`, LIMITS.ordersPerCustomer))) return failed("Too many orders in a short time. Wait an hour, or contact us.");

  const [contact, basket, rules] = await Promise.all([contactFor(input.delivery, customer, country), loadBasket(country, input.basket), getPricingRules(country)]);
  if (!contact) return failed("Choose a delivery address.");
  if (basket.missing.length > 0) return failed("Something in your cart is no longer sold. Go back to your cart to remove it.");
  const zone = zoneFor(rules, contact.destination);
  if (!zone) return failed("We do not deliver to that town yet. Choose another town or pickup.");

  const now = new Date();
  const options = checkoutOptions({ lines: basket.lines, zone, rules, today: todayIn(rules.timeZone, now), methodCode: input.methodCode });
  const shownNow = options.mode === "pay" ? options.price.totalMinor : null;
  // Never charge a total the customer has not seen.
  if (shownNow !== input.shownTotalMinor) return failed("The price or stock has just changed. Check the new total, then continue.");

  const quoteIds = options.mode === "quote" ? options.quoteProductIds : [];
  const status = options.mode === "pay" ? "awaiting_payment" : "awaiting_quote";
  try {
    const order = await db.order.create({
      data: {
        requestId: input.requestId,
        countryCode: country,
        userId: customer.id,
        status,
        shipsFromDubai: basket.lines.some(({ stockLocation }) => stockLocation === "dubai"),
        contactName: contact.contactName,
        phoneNumber: contact.phoneNumber,
        email: customer.email,
        addressDetails: contact.addressDetails,
        landmark: contact.landmark,
        zoneId: zone.id,
        zoneName: zone.name,
        town: destinationName(zone, contact.destination),
        isPickup: zone.isPickup,
        trackingToken: newToken(),
        notifyEmail: Boolean(customer.email),
        ...(options.mode === "pay" ? pricedColumns(options, rules, now) : {}),
        lines: { create: basket.lines.map((line, index) => lineColumns(line, index, quoteIds)) },
        events: { create: { toStatus: status } },
      },
      select: { id: true },
    });
    return { ok: true, orderId: order.id, mode: options.mode };
  } catch (error) {
    // Double click: the first request created the order between our check and here.
    const winner = (error as { readonly code?: string }).code === UNIQUE_VIOLATION ? await findByRequest(input.requestId, customer.id) : null;
    if (winner) return winner;
    throw error;
  }
}

async function findByRequest(requestId: string, userId: string): Promise<PlaceOrderResult | null> {
  const order = await getDb().order.findFirst({ where: { requestId, userId }, select: { id: true, status: true } });
  return order ? { ok: true, orderId: order.id, mode: order.status === "awaiting_quote" ? "quote" : "pay" } : null;
}
