import "server-only";
import type { CountryCode } from "@/lib/countries";
import type { PaymentChannel, PaymentProgress, StartPaymentResult } from "@/lib/orders/payment";
import { quoteOpen } from "@/lib/orders/quote";
import { orderNumber } from "@/lib/orders/status";
import { getDb } from "@/server/db";
import { loadBasket } from "@/server/orders/basket";
import { checkoutOptions } from "@/server/orders/checkout-options";
import { isPaid } from "@/server/orders/order-data";
import { pricedColumns } from "@/server/orders/place";
import { todayIn } from "@/server/pricing/calendar";
import { getPricingRules } from "@/server/pricing/load";
import { getStoreSettings } from "@/server/store-settings";
import { confirmPayment } from "./confirm";
import { initializePayment, paystackConfigured, PaystackError, verifyPayment } from "./paystack";

const UNIQUE_VIOLATION = "P2002";
const REFERENCE_SUFFIX_LENGTH = 12;
export const PAYMENT_UNAVAILABLE = "Payment is not available yet. Your order is saved; please try again later.";
const TRY_AGAIN = "We could not reach Paystack. Nothing was charged. Please try again.";
const STOCK_CHANGED = "The stock has changed, so this order can no longer be paid as it is. Please order again from your cart.";

const PAYABLE_INCLUDE = { lines: { orderBy: { sortOrder: "asc" } }, quote: true } as const;

function loadPayable(orderId: string) {
  return getDb().order.findUniqueOrThrow({ where: { id: orderId }, include: PAYABLE_INCLUDE });
}
type PayableOrder = Awaited<ReturnType<typeof loadPayable>>;

function failed(error: string): StartPaymentResult {
  return { kind: "error", error };
}

/**
 * The Pay button. The caller has already checked that this visitor may pay this order. The amount is
 * always the order's own total on the server; when it is not the one on screen, nothing is charged (C-13).
 */
export async function startPayment(orderId: string, channel: PaymentChannel, shownTotalMinor: number, now = new Date()): Promise<StartPaymentResult> {
  if (!paystackConfigured()) return failed(PAYMENT_UNAVAILABLE);
  const saved = await loadPayable(orderId);
  if (isPaid(saved.status)) return { kind: "paid" };
  if (!canBePaid(saved, now)) return failed("This order can no longer be paid. Nothing was charged.");
  const order = await withCurrentPrice(saved, now);
  if (!order) return failed(STOCK_CHANGED);
  if (order.totalMinor !== shownTotalMinor) return { kind: "price_changed", totalMinor: order.totalMinor };
  try {
    return await openAttempt(order, channel);
  } catch (error) {
    if (!(error instanceof PaystackError)) throw error;
    console.error(error.message);
    return failed(TRY_AGAIN);
  }
}

function canBePaid(order: PayableOrder, now: Date): boolean {
  if (order.status === "awaiting_payment") return true;
  return order.status === "awaiting_approval" && order.quote !== null && quoteOpen(order.quote, now);
}

/** Within the price hold (and for quotes) the stored price stands; after it, the order is priced again. Null when it now needs a quote. */
async function withCurrentPrice(order: PayableOrder, now: Date): Promise<PayableOrder | null> {
  if (order.status === "awaiting_approval" || (order.priceHeldUntil && now < order.priceHeldUntil)) return order;
  const country = order.countryCode as CountryCode; // written by placeOrder from a checked code
  const input = order.lines.flatMap(({ productId, quantity }) => (productId ? [{ productId, quantity }] : []));
  const [basket, rules] = await Promise.all([loadBasket(country, input), getPricingRules(country)]);
  const zone = rules.zones.find(({ id }) => id === order.zoneId);
  if (!zone || basket.lines.length !== order.lines.length) return null;
  const options = checkoutOptions({ lines: basket.lines, zone, rules, today: todayIn(rules.timeZone, now), methodCode: order.methodCode ?? undefined });
  if (options.mode === "quote") return null;
  const db = getDb();
  const priceOf = new Map(basket.lines.map(({ productId, unitPriceMinor }) => [productId, unitPriceMinor]));
  // Matching on the status: an order paid a moment ago keeps its price (C-16).
  const { count } = await db.order.updateMany({ where: { id: order.id, status: "awaiting_payment" }, data: pricedColumns(options, rules, now) });
  if (count === 0) return null;
  await db.$transaction(order.lines.map((line) => db.orderLine.update({ where: { id: line.id }, data: { unitPriceMinor: priceOf.get(line.productId ?? "") } })));
  return loadPayable(order.id);
}

/** Reuses the open attempt when it is for the same amount and channel; otherwise checks it is unpaid and replaces it. */
async function openAttempt(order: PayableOrder, channel: PaymentChannel): Promise<StartPaymentResult> {
  const db = getDb();
  const open = await db.paymentAttempt.findFirst({ where: { orderId: order.id, status: "pending" } });
  if (open) {
    if ((await checkWithPaystack(open.reference)) === "paid") return { kind: "paid" };
    if (open.accessCode && open.channel === channel && open.amountMinor === order.totalMinor) return { kind: "ready", accessCode: open.accessCode };
    await db.paymentAttempt.updateMany({ where: { id: open.id, status: "pending" }, data: { status: "failed", reason: "Replaced by a new attempt", settledAt: new Date() } });
  }
  const number = orderNumber(order.seq);
  const reference = `${number}-${crypto.randomUUID().replaceAll("-", "").slice(0, REFERENCE_SUFFIX_LENGTH)}`;
  try {
    await db.paymentAttempt.create({ data: { orderId: order.id, reference, amountMinor: order.totalMinor, channel } });
  } catch (error) {
    // The database allows one open attempt per order: another tab got there first.
    if ((error as { readonly code?: string }).code === UNIQUE_VIOLATION) return failed("A payment for this order is already starting. Wait a moment, then try again.");
    throw error;
  }
  try {
    const accessCode = await initializePayment({ email: await payerEmail(order), amountMinor: order.totalMinor, reference, channel, orderNumber: number });
    await db.paymentAttempt.update({ where: { reference }, data: { accessCode } });
    return { kind: "ready", accessCode };
  } catch (error) {
    await db.paymentAttempt.update({ where: { reference }, data: { status: "failed", reason: "Could not start with Paystack", settledAt: new Date() } });
    throw error;
  }
}

/** Paystack requires an email. Customers who signed up by phone have none, so theirs goes to the store's own inbox, tagged with the order. */
async function payerEmail(order: PayableOrder): Promise<string> {
  if (order.email) return order.email;
  const { email } = await getStoreSettings(order.countryCode as CountryCode);
  return email.replace("@", `+${orderNumber(order.seq).toLowerCase()}@`);
}

/** Asks Paystack about a payment and applies the answer. Used on return from the popup, before a retry and by the scheduled check. */
export async function checkWithPaystack(reference: string): Promise<PaymentProgress> {
  const charge = await verifyPayment(reference);
  if (!charge) return "waiting";
  const outcome = await confirmPayment(getDb(), charge);
  if (outcome === "paid" || outcome === "duplicate") return "paid";
  return outcome === "failed" ? "failed" : "waiting";
}

/** Where a payment stands, for the page that waits for it. With `ask`, Paystack is asked in case its webhook is late. */
export async function paymentProgress(orderId: string, ask: boolean): Promise<PaymentProgress> {
  const read = () => getDb().order.findUniqueOrThrow({ where: { id: orderId }, select: { status: true, payments: { orderBy: { createdAt: "desc" }, take: 1 } } });
  const order = await read();
  const attempt = order.payments[0];
  if (ask && attempt?.status === "pending" && paystackConfigured()) await checkWithPaystack(attempt.reference).catch((error: unknown) => console.error(error));
  const latest = ask ? await read() : order;
  if (isPaid(latest.status)) return "paid";
  if (latest.status !== "awaiting_payment" && latest.status !== "awaiting_approval") return "closed";
  return latest.payments[0]?.status === "failed" ? "failed" : "waiting";
}
