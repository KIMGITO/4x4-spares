import { describe, expect, it } from "vitest";
import { canMove, ORDER_STATUSES, orderNumber, type OrderStatus, quoteNumber } from "@/lib/orders/status";

/** The status table in docs/superpowers/specs/2026-12-21-phase-4-checkout-design.md. */
const BEFORE_PAYMENT: readonly (readonly [OrderStatus, readonly OrderStatus[]])[] = [
  ["awaiting_quote", ["awaiting_approval", "cancelled"]],
  ["awaiting_approval", ["paid", "declined", "expired"]],
  ["awaiting_payment", ["paid", "cancelled"]],
  ["delivered", []],
  ["declined", []],
  ["expired", []],
  ["cancelled", []],
];

const DUBAI_STEPS: readonly OrderStatus[] = ["paid", "packed", "shipped", "arrived", "cleared", "out_for_delivery", "delivered"];
const NAIROBI_STEPS: readonly OrderStatus[] = ["paid", "out_for_delivery", "delivered"];

function movesFrom(from: OrderStatus, shipsFromDubai: boolean): readonly OrderStatus[] {
  return ORDER_STATUSES.filter((to) => canMove(from, to, shipsFromDubai));
}

describe("order status rules", () => {
  it.each(BEFORE_PAYMENT)("%s moves only to the statuses in the table", (from, allowed) => {
    expect([...movesFrom(from, true)].sort()).toEqual([...allowed].sort());
    expect([...movesFrom(from, false)].sort()).toEqual([...allowed].sort());
  });

  it("a Dubai order goes through every shipment step in order", () => {
    DUBAI_STEPS.slice(0, -1).forEach((from, index) => expect(movesFrom(from, true)).toEqual([DUBAI_STEPS[index + 1]]));
  });

  it("a Nairobi order goes from paid to out for delivery to delivered", () => {
    NAIROBI_STEPS.slice(0, -1).forEach((from, index) => expect(movesFrom(from, false)).toEqual([NAIROBI_STEPS[index + 1]]));
    expect(canMove("paid", "packed", false)).toBe(false);
  });

  it("a paid order can never go back to being priced or paid again", () => {
    expect(canMove("paid", "awaiting_payment", true)).toBe(false);
    expect(canMove("paid", "awaiting_quote", true)).toBe(false);
    expect(canMove("expired", "paid", true)).toBe(false);
  });

  it("numbers orders and quotes as in the designs", () => {
    expect(orderNumber(10492)).toBe("4PC-10492");
    expect(quoteNumber(2041)).toBe("Q-2041");
  });
});
