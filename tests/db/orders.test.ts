// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { anonymiseOrders, deletionBlockedBy } from "@/server/orders/anonymise";
import type { OrderStatus } from "@/lib/orders/status";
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

  describe("deleting an account (Q-14)", () => {
    async function customer(): Promise<string> {
      const id = `test-${crypto.randomUUID()}`;
      await db.user.create({ data: { id, name: "Wanjiru Kamau", email: `${id}@example.com` } });
      return id;
    }

    async function orderOf(userId: string, status: OrderStatus): Promise<string> {
      const { id } = await db.order.create({
        data: {
          ...testOrder({ status, trackingToken: newToken(), userId, email: "w@example.com", addressDetails: "Section 58", landmark: "Naivas" }),
          payments: { create: { reference: `test-${crypto.randomUUID()}`, amountMinor: 100_000, channel: "mpesa", status: "succeeded", receipt: "SLL7KEEP" } },
          notifications: { create: { channel: "sms", recipient: "+254700000000", text: "Hi" } },
        },
      });
      created.push(id);
      return id;
    }

    it("waits while a paid order is not delivered", async () => {
      const userId = await customer();
      await orderOf(userId, "shipped");
      expect(await deletionBlockedBy(db, userId)).toBe("order");
      await db.user.delete({ where: { id: userId } });
    });

    it("keeps amounts and the payment reference, and removes every personal detail", async () => {
      const userId = await customer();
      const [delivered, unpaid] = [await orderOf(userId, "delivered"), await orderOf(userId, "awaiting_payment")];
      const oldToken = (await db.order.findUniqueOrThrow({ where: { id: delivered } })).trackingToken;
      expect(await deletionBlockedBy(db, userId)).toBeNull();
      await db.$transaction(async (tx) => {
        await anonymiseOrders(tx, userId);
        await tx.user.delete({ where: { id: userId } });
      });
      const kept = await db.order.findUniqueOrThrow({ where: { id: delivered }, include: { payments: true, notifications: true } });
      expect(kept).toMatchObject({ status: "delivered", totalMinor: 100_000, userId: null, contactName: null, phoneNumber: null, email: null, addressDetails: null, landmark: null, notifications: [], payments: [{ receipt: "SLL7KEEP" }] });
      expect(kept.trackingToken).not.toBe(oldToken);
      expect((await db.order.findUniqueOrThrow({ where: { id: unpaid } })).status).toBe("cancelled");
    });
  });
});
