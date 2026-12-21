// @vitest-environment node
/* eslint-disable ts-patterns/no-magic-numbers -- amounts and times are test data */
import { afterAll, describe, expect, it } from "vitest";
import type { OrderStatus } from "@/lib/orders/status";
import { newToken } from "@/server/orders/token";
import { confirmPayment } from "@/server/payments/confirm";
import { declineQuote, expireQuotes } from "@/server/quotes/close";
import { type QuoteActor, sendQuote } from "@/server/quotes/send";
import { DB_TIMEOUT_MS, testDb, testOrder } from "../support/db";

const HOUR_MS = 3_600_000;
const NOW = new Date("2026-12-22T15:00:00Z");
const after = (hours: number, ms = 0): Date => new Date(NOW.getTime() + hours * HOUR_MS + ms);
const MANAGER: QuoteActor = { id: "test-manager", name: "Test Manager", role: "manager" };

describe.skipIf(!testDb)("quotes", { timeout: DB_TIMEOUT_MS }, () => {
  const db = testDb!;
  const orders: string[] = [];

  afterAll(async () => {
    await db.order.deleteMany({ where: { id: { in: orders } } });
    await db.$disconnect();
  });

  async function request(status: OrderStatus = "awaiting_quote"): Promise<{ readonly id: string; readonly lineId: string }> {
    const { id, lines } = await db.order.create({
      data: {
        ...testOrder({ status, trackingToken: newToken(), itemsMinor: 0, totalMinor: 0 }),
        lines: { create: { name: "Used engine", quantity: 2, stockLocation: "dubai", needsQuote: true } },
      },
      include: { lines: true },
    });
    orders.push(id);
    return { id, lineId: lines[0]!.id };
  }

  const priceOf = ({ id, lineId }: { readonly id: string; readonly lineId: string }) => ({
    orderId: id,
    lines: [{ lineId, unitPriceMinor: 38_500_000 }],
    methodName: "Sea freight",
    shippingMinor: 2_800_000,
    dutyVatMinor: 9_000_000,
    clearingMinor: 650_000,
    deliveryMinor: 450_000,
    arrives: { from: "2027-02-02", to: "2027-02-16" },
  });
  const send = (order: { readonly id: string; readonly lineId: string }, actor = MANAGER) => sendQuote(db, priceOf(order), actor, NOW);
  const read = (id: string) => db.order.findUniqueOrThrow({ where: { id }, include: { quote: true, lines: true, notifications: true, payments: true, events: { orderBy: { at: "asc" } } } });

  it("C-14: stores the priced charges, sends the link and charges nothing", async () => {
    const order = await request();
    const sent = await send(order);
    expect(sent.ok).toBe(true);
    const saved = await read(order.id);
    expect(saved).toMatchObject({ status: "awaiting_approval", itemsMinor: 77_000_000, totalMinor: 77_000_000 + 2_800_000 + 9_000_000 + 650_000 + 450_000, payments: [], events: [{ actorName: "Test Manager" }] });
    expect(saved.quote?.expiresAt).toEqual(after(48));
    expect(saved.notifications[0]?.text).toContain(`/quote/${saved.quote?.token}`);
    expect(await db.auditLog.count({ where: { action: "quote.send", entityId: order.id, actorId: MANAGER.id } })).toBe(1);
  });

  it("refuses staff whose role may not set prices", async () => {
    const order = await request();
    expect(await send(order, { ...MANAGER, role: "sales" })).toEqual({ ok: false, error: "Your role cannot send quotes." });
    expect((await read(order.id)).status).toBe("awaiting_quote");
  });

  it("C-16: a paid order can never be priced again", async () => {
    const order = await request("paid");
    expect((await send(order)).ok).toBe(false);
    expect(await read(order.id)).toMatchObject({ status: "paid", totalMinor: 0, quote: null });
  });

  it("needs a price for every item", async () => {
    const order = await request();
    expect(await sendQuote(db, { ...priceOf(order), lines: [] }, MANAGER, NOW)).toEqual({ ok: false, error: "Enter a price for every item." });
  });

  it("C-15: declining closes the request with nothing charged, and it is in the history", async () => {
    const order = await request();
    await send(order);
    const token = (await read(order.id)).quote!.token;
    expect(await declineQuote(db, token, after(1))).toBe(true);
    expect(await declineQuote(db, token, after(1))).toBe(false);
    const closed = await read(order.id);
    expect(closed).toMatchObject({ status: "declined", payments: [] });
    expect(closed.events.at(-1)).toMatchObject({ toStatus: "declined" });
    expect(closed.quote?.respondedAt).toEqual(after(1));
  });

  it("expires at 48 hours, not a moment before", async () => {
    const order = await request();
    await send(order);
    await expireQuotes(db, after(48, -1));
    expect((await read(order.id)).status).toBe("awaiting_approval");
    await expireQuotes(db, after(48));
    expect((await read(order.id)).status).toBe("expired");
  });

  it("a payment started just before the end is waited for, and counts", async () => {
    const order = await request();
    await send(order);
    const { totalMinor } = await read(order.id);
    const reference = `test-${crypto.randomUUID()}`;
    await db.paymentAttempt.create({ data: { orderId: order.id, reference, amountMinor: totalMinor, channel: "mpesa", createdAt: after(48, -60_000) } });
    await expireQuotes(db, after(48));
    expect((await read(order.id)).status).toBe("awaiting_approval");
    expect(await confirmPayment(db, { reference, state: "succeeded", amountMinor: totalMinor, currency: "KES" })).toBe("paid");
  });

  it("an abandoned payment does not keep a quote open", async () => {
    const order = await request();
    await send(order);
    await db.paymentAttempt.create({ data: { orderId: order.id, reference: `test-${crypto.randomUUID()}`, amountMinor: 1, channel: "mpesa", createdAt: after(47) } });
    await expireQuotes(db, after(48));
    expect((await read(order.id)).status).toBe("expired");
  });
});
