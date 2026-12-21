// @vitest-environment node
/* eslint-disable ts-patterns/no-magic-numbers -- amounts and stock levels are test data */
import { afterAll, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import type { Charge } from "@/server/payments/charge";
import { confirmPayment } from "@/server/payments/confirm";
import { newToken } from "@/server/orders/token";
import { DB_TIMEOUT_MS, testDb, testOrder } from "../support/db";

const PRICE = 100_000;

describe.skipIf(!testDb)("confirming a payment", { timeout: DB_TIMEOUT_MS }, () => {
  const db = testDb!;
  const orders: string[] = [];
  const products: string[] = [];

  afterAll(async () => {
    await db.order.deleteMany({ where: { id: { in: orders } } });
    await db.product.deleteMany({ where: { id: { in: products } } });
    await db.$disconnect();
  });

  async function product(stockQty: number): Promise<string> {
    const { id: categoryId } = await db.category.findFirstOrThrow();
    const slug = `test-${crypto.randomUUID()}`;
    const { id } = await db.product.create({
      data: { slug, sku: slug, kind: "part", categoryId, brand: "Test", name: "Test pads", description: "", priceMinor: PRICE, condition: "new_genuine", stockLocation: "dubai", stockQty, hidden: true },
    });
    products.push(id);
    return id;
  }

  async function order(productId: string, data: Partial<Prisma.OrderUncheckedCreateInput> = {}): Promise<{ id: string; charge: Charge }> {
    const reference = `test-${crypto.randomUUID()}`;
    const { id } = await db.order.create({
      data: {
        ...testOrder({ status: "awaiting_payment", trackingToken: newToken(), ...data }),
        lines: { create: { productId, name: "Test pads", quantity: 1, unitPriceMinor: PRICE, stockLocation: "dubai" } },
        payments: { create: { reference, amountMinor: PRICE, channel: "mpesa" } },
      },
    });
    orders.push(id);
    return { id, charge: { reference, state: "succeeded", amountMinor: PRICE, currency: "KES", receipt: "SLL7K2TEST" } };
  }

  const stockOf = async (id: string) => (await db.product.findUniqueOrThrow({ where: { id } })).stockQty;
  const read = (id: string) => db.order.findUniqueOrThrow({ where: { id }, include: { payments: true, notifications: true, events: true } });

  it("C-11: marks the order paid, saves the receipt, takes the stock and queues an SMS", async () => {
    const item = await product(3);
    const { id, charge } = await order(item);
    expect(await confirmPayment(db, charge)).toBe("paid");
    const paid = await read(id);
    expect(paid).toMatchObject({ status: "paid", needsAttention: null, payments: [{ status: "succeeded", receipt: "SLL7K2TEST" }] });
    expect(paid.paidAt).not.toBeNull();
    expect(paid.notifications.map(({ channel }) => channel)).toEqual(["sms"]);
    expect(await stockOf(item)).toBe(2);
  });

  it("does nothing the second time, even when both arrive together", async () => {
    const item = await product(3);
    const { id, charge } = await order(item);
    const results = await Promise.all([confirmPayment(db, charge), confirmPayment(db, charge)]);
    expect([...results].sort()).toEqual(["duplicate", "paid"]);
    expect(await stockOf(item)).toBe(2);
    expect((await read(id)).notifications).toHaveLength(1);
  });

  it("two buyers of the last unit: both are paid, the second is flagged for staff", async () => {
    const item = await product(1);
    const [first, second] = [await order(item), await order(item)];
    expect(await Promise.all([confirmPayment(db, first.charge), confirmPayment(db, second.charge)])).toEqual(["paid", "paid"]);
    const notes = (await Promise.all([read(first.id), read(second.id)])).map(({ needsAttention }) => needsAttention);
    expect(notes.filter(Boolean)).toEqual(["Sold out after payment: Test pads"]);
    expect(await stockOf(item)).toBe(0);
  });

  it.each([
    ["a smaller amount", { amountMinor: PRICE - 100 }],
    ["another currency", { currency: "NGN" }],
  ])("%s never marks the order paid; it is flagged", async (_case, change) => {
    const { id, charge } = await order(await product(3));
    expect(await confirmPayment(db, { ...charge, ...change })).toBe("flagged");
    expect(await read(id)).toMatchObject({ status: "awaiting_payment", payments: [{ status: "flagged" }] });
    expect((await read(id)).needsAttention).toContain("Payment does not match");
  });

  it("money for a cancelled order is recorded and flagged, not lost", async () => {
    const { id, charge } = await order(await product(3), { status: "cancelled" });
    expect(await confirmPayment(db, charge)).toBe("flagged");
    expect(await read(id)).toMatchObject({ status: "cancelled", payments: [{ status: "flagged", receipt: "SLL7K2TEST" }] });
  });

  it("a second payment on a paid order is flagged", async () => {
    const { id, charge } = await order(await product(3));
    await confirmPayment(db, charge);
    const reference = `test-${crypto.randomUUID()}`;
    await db.paymentAttempt.create({ data: { orderId: id, reference, amountMinor: PRICE, channel: "card" } });
    expect(await confirmPayment(db, { ...charge, reference })).toBe("flagged");
    expect(await read(id)).toMatchObject({ status: "paid" });
  });

  it("a late payment on a replaced attempt is honoured at the amount paid", async () => {
    const { id, charge } = await order(await product(3), { totalMinor: PRICE + 5000, priceHeldUntil: new Date(0) });
    await db.paymentAttempt.update({ where: { reference: charge.reference }, data: { status: "failed", reason: "Replaced" } });
    expect(await confirmPayment(db, charge)).toBe("paid");
    expect((await read(id)).needsAttention).toBe("Paid KES 1,000 at an earlier price; the order total is KES 1,050");
  });

  it("C-12: a failed payment leaves the order Awaiting payment", async () => {
    const { id, charge } = await order(await product(3));
    expect(await confirmPayment(db, { ...charge, state: "failed", reason: "Cancelled by user" })).toBe("failed");
    expect(await read(id)).toMatchObject({ status: "awaiting_payment", payments: [{ status: "failed", reason: "Cancelled by user" }] });
  });

  it("ignores a reference it does not know", async () => {
    expect(await confirmPayment(db, { reference: "nope", state: "succeeded", amountMinor: 1, currency: "KES" })).toBe("unknown");
  });

  it("allows one open payment per order", async () => {
    const { id } = await order(await product(3));
    await expect(db.paymentAttempt.create({ data: { orderId: id, reference: `test-${crypto.randomUUID()}`, amountMinor: PRICE, channel: "card" } })).rejects.toMatchObject({ code: "P2002" });
  });
});
