// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { newToken } from "@/server/orders/token";
import { moveOrder } from "@/server/orders/transition";
import { DB_TIMEOUT_MS, testDb, testOrder } from "../support/db";

describe.skipIf(!testDb)("moving an order", { timeout: DB_TIMEOUT_MS }, () => {
  const db = testDb!;
  const created: string[] = [];

  afterAll(async () => {
    await db.order.deleteMany({ where: { id: { in: created } } });
    await db.$disconnect();
  });

  async function order(status: "awaiting_payment" | "paid" = "awaiting_payment"): Promise<string> {
    const { id } = await db.order.create({ data: testOrder({ status, trackingToken: newToken() }) });
    created.push(id);
    return id;
  }

  it("lets exactly one of two simultaneous requests win, with one history entry", async () => {
    const orderId = await order();
    const results = await Promise.all([1, 2].map(() => db.$transaction((tx) => moveOrder(tx, { orderId, to: "paid" }))));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await db.orderEvent.findMany({ where: { orderId } })).toMatchObject([{ fromStatus: "awaiting_payment", toStatus: "paid" }]);
  });

  it("refuses a move that the rules do not allow and writes nothing", async () => {
    const orderId = await order("paid");
    expect(await moveOrder(db, { orderId, to: "awaiting_payment" })).toBe(false);
    expect(await db.orderEvent.count({ where: { orderId } })).toBe(0);
  });

  it("gives every order its own number", async () => {
    const orders = await db.order.findMany({ where: { id: { in: [await order(), await order()] } }, select: { seq: true } });
    expect(new Set(orders.map(({ seq }) => seq)).size).toBe(2);
  });
});
