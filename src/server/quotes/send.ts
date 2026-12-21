import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { orderNumber, quoteNumber } from "@/lib/orders/status";
import { QUOTE_VALID_HOURS } from "@/lib/orders/quote";
import { ROLES, type StaffRole } from "@/server/auth/permissions";
import { queueMessage, quoteMessage } from "@/server/notifications/messages";
import { arrivalColumns } from "@/server/orders/arrival-columns";
import { arrivalText, orderCharges } from "@/server/orders/order-data";
import { newToken } from "@/server/orders/token";
import { moveOrder } from "@/server/orders/transition";
import type { DateRange } from "@/server/pricing/calendar";

const MS_PER_HOUR = 3_600_000;

export interface QuoteActor {
  readonly id: string;
  readonly name: string;
  readonly role: StaffRole;
}

/** What the admin enters on Send quote (screen A10, Phase 5). Amounts are KES minor units. */
export interface QuotePrice {
  readonly orderId: string;
  readonly lines: readonly { readonly lineId: string; readonly unitPriceMinor: number }[];
  readonly methodName: string | null;
  readonly shippingMinor: number;
  readonly dutyVatMinor: number;
  readonly clearingMinor: number;
  readonly deliveryMinor: number;
  readonly arrives: DateRange;
  /** What is included, e.g. "Crated, 90-day warranty". */
  readonly note?: string;
}

export type SendQuoteResult = { readonly ok: true; readonly token: string } | { readonly ok: false; readonly error: string };

function refused(error: string): SendQuoteResult {
  return { ok: false, error };
}

/** Thrown inside the transaction to undo everything when the order has already moved on. */
class NotAwaitingQuoteError extends Error {}

function validAmount(amount: number): boolean {
  return Number.isSafeInteger(amount) && amount >= 0;
}

/**
 * Prices a quote request and sends the customer the pay or decline link (flows.md, Pay a quote).
 * Only an order that is Awaiting quote can be priced, so a paid order never can (C-16). The Phase 5
 * admin screen calls this after requireStaff().
 */
export async function sendQuote(db: PrismaClient, price: QuotePrice, actor: QuoteActor, now = new Date()): Promise<SendQuoteResult> {
  if (!ROLES[actor.role].authorize({ quote: ["send"] }).success) return refused("Your role cannot send quotes.");
  const { orderId, shippingMinor, dutyVatMinor, clearingMinor, deliveryMinor } = price;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { lines: true } });
  if (!order || order.status !== "awaiting_quote") return refused("Only an order waiting for a quote can be priced.");
  const unitPrices = new Map(price.lines.map(({ lineId, unitPriceMinor }) => [lineId, unitPriceMinor]));
  const itemPrices = order.lines.map(({ id, quantity }) => ({ id, quantity, unit: unitPrices.get(id) ?? 0 }));
  if (itemPrices.some(({ unit }) => !validAmount(unit) || unit === 0)) return refused("Enter a price for every item.");
  if (![shippingMinor, dutyVatMinor, clearingMinor, deliveryMinor].every(validAmount)) return refused("Charges cannot be negative.");

  const itemsMinor = itemPrices.reduce((total, { quantity, unit }) => total + unit * quantity, 0);
  const totalMinor = itemsMinor + shippingMinor + dutyVatMinor + clearingMinor + deliveryMinor;
  const token = newToken();
  const expiresAt = new Date(now.getTime() + QUOTE_VALID_HOURS * MS_PER_HOUR);
  try {
    await db.$transaction(async (tx) => {
      if (!(await moveOrder(tx, { orderId, to: "awaiting_approval", actor }))) throw new NotAwaitingQuoteError();
      await Promise.all(itemPrices.map(({ id, unit }) => tx.orderLine.update({ where: { id }, data: { unitPriceMinor: unit } })));
      const priced = await tx.order.update({
        where: { id: orderId },
        data: { itemsMinor, shippingMinor, dutyVatMinor, clearingMinor, deliveryMinor, totalMinor, methodName: price.methodName, ...arrivalColumns(price.arrives) },
        include: { lines: true },
      });
      const quote = await tx.quote.create({ data: { orderId, token, note: price.note, sentAt: now, expiresAt } });
      await tx.auditLog.create({
        data: { actorId: actor.id, actorName: actor.name, actorRole: actor.role, action: "quote.send", entity: "order", entityId: orderId, details: { totalMinor, quote: quoteNumber(quote.seq) } },
      });
      await queueMessage(tx, priced, quoteMessage({ ...orderCharges(priced), ...priced, number: orderNumber(priced.seq), arrives: arrivalText(priced) }, { ...quote, number: quoteNumber(quote.seq) }));
    });
  } catch (error) {
    if (error instanceof NotAwaitingQuoteError) return refused("Only an order waiting for a quote can be priced.");
    throw error;
  }
  return { ok: true, token };
}
