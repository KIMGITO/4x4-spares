/* eslint-disable ts-patterns/no-magic-numbers -- dates and days are test data */
import { describe, expect, it } from "vitest";
import type { OrderStatus } from "@/lib/orders/status";
import { buildTimeline, type TimelineOrder } from "@/server/orders/timeline";
import { toPublicTracking } from "@/server/orders/tracking";

const LEGS = [
  { key: "dispatch", label: "Packed in Dubai", days: { min: 1, max: 2 } },
  { key: "transit", label: "Flight to Nairobi", days: { min: 2, max: 3 } },
  { key: "clearing", label: "Customs cleared", days: { min: 2, max: 3 } },
  { key: "local", label: "Delivered to you", days: { min: 1, max: 2 } },
];
const CONTEXT = { timeZone: "Africa/Nairobi", calendar: { skipSundaysHolidays: true, holidays: new Set<string>() }, today: "2027-01-04" };
const event = (toStatus: OrderStatus, at: string) => ({ toStatus, at: new Date(at) });

const ORDER: TimelineOrder = {
  status: "paid",
  shipsFromDubai: true,
  isPickup: false,
  methodCode: "air_economy",
  legs: LEGS,
  arrivesFrom: new Date("2027-01-11"),
  arrivesTo: new Date("2027-01-15"),
  shipment: null,
  // Mon 4 Jan 2027, 07:40 UTC is 10:40 in Nairobi.
  events: [event("awaiting_payment", "2027-01-04T07:40:00Z"), event("paid", "2027-01-04T07:41:00Z")],
};

describe("order timeline", () => {
  it("shows dates for finished steps and estimates for the rest", () => {
    const { steps, arrival } = buildTimeline(ORDER, CONTEXT);
    expect(steps.map(({ label, state, date }) => [label, state, date])).toEqual([
      ["Order placed", "done", "4 Jan, 10:40"],
      ["Payment confirmed", "done", "4 Jan, 10:41"],
      ["Packed in Dubai", "next", "Estimated 5–6 Jan"],
      ["Flying to Nairobi", "next", "Estimated 5–6 Jan"],
      ["Arrived in Kenya", "next", "Estimated 7–9 Jan"],
      ["Customs cleared", "next", "Estimated 9–13 Jan"],
      ["Out for delivery", "next", "Estimated 9–13 Jan"],
      ["Delivered", "next", "Estimated 11–15 Jan"],
    ]);
    expect(arrival).toEqual({ from: "2027-01-11", to: "2027-01-15" });
  });

  it("C-17: once shipped, shows the carrier and number and moves the later dates", () => {
    const shipped: TimelineOrder = {
      ...ORDER,
      status: "shipped",
      events: [...ORDER.events, event("packed", "2027-01-08T08:00:00Z"), event("shipped", "2027-01-11T08:00:00Z")],
      shipment: { carrier: "Emirates SkyCargo", trackingNumber: "176-1234 5675" },
    };
    const { steps, arrival } = buildTimeline(shipped, { ...CONTEXT, today: "2027-01-11" });
    expect(steps[3]).toMatchObject({ label: "Flying to Nairobi", state: "current", date: "11 Jan, 11:00", detail: "Emirates SkyCargo, 176-1234 5675" });
    expect(steps[4]?.date).toBe("Estimated 13–14 Jan");
    expect(arrival).toEqual({ from: "2027-01-16", to: "2027-01-20" });
  });

  it("never estimates a date that has already passed", () => {
    const { arrival } = buildTimeline(ORDER, { ...CONTEXT, today: "2027-01-20" });
    expect(arrival?.from).toBe("2027-01-20");
  });

  it("Nairobi stock has four steps, and pickup has its own wording", () => {
    const local: TimelineOrder = { ...ORDER, shipsFromDubai: false, isPickup: true, methodCode: null, legs: [LEGS[3]!] };
    expect(buildTimeline(local, CONTEXT).steps.map(({ label }) => label)).toEqual(["Order placed", "Payment confirmed", "Ready for pickup", "Collected"]);
  });

  it("a quoted order without stored steps keeps the dates that were quoted", () => {
    const quoted = buildTimeline({ ...ORDER, legs: null }, CONTEXT);
    expect(quoted.arrival).toEqual({ from: "2027-01-11", to: "2027-01-15" });
    expect(quoted.steps[2]?.date).toBeUndefined();
    expect(quoted.steps.at(-1)?.date).toBe("Estimated 11–15 Jan");
  });

  it("an unpaid order has no estimates yet", () => {
    expect(buildTimeline({ ...ORDER, status: "awaiting_payment", events: ORDER.events.slice(0, 1) }, CONTEXT).steps.filter(({ date }) => date)).toHaveLength(1);
  });
});

describe("C-18: the public tracking link", () => {
  it("carries the first name and town, and no other personal detail, price or payment reference", () => {
    const record = {
      ...ORDER,
      seq: 10492,
      town: "Nakuru",
      methodName: "Air economy",
      chargeableGrams: 2100,
      contactName: "Wanjiru Kamau",
      phoneNumber: "+254712345678",
      email: "wanjiru@example.com",
      addressDetails: "Section 58",
      landmark: "Near Naivas",
      totalMinor: 1_458_000,
      userId: "user-1",
      payments: [{ receipt: "SLL7K2ABCD" }],
      lines: [{ id: "l1", name: "Front Brake Pads", imageUrl: null, quantity: 1, unitPriceMinor: 650_000 }],
      shipment: { carrier: null, trackingNumber: null, weightGrams: null, boxes: null, delayReason: null },
    };
    const shown = toPublicTracking(record, CONTEXT);
    expect(shown).toMatchObject({ number: "4PC-10492", firstName: "Wanjiru", town: "Nakuru" });
    const text = JSON.stringify(shown);
    ["Kamau", "254712345678", "wanjiru@example.com", "Section 58", "Naivas", "1458000", "650000", "SLL7K2ABCD", "user-1"].forEach((secret) => expect(text).not.toContain(secret));
  });
});
