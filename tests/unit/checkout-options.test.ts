/* eslint-disable ts-patterns/no-magic-numbers -- rates, weights and expected totals are test data */
import { describe, expect, it } from "vitest";
import { basketSchema } from "@/lib/schemas/checkout";
import { checkoutOptions } from "@/server/orders/checkout-options";
import type { PriceLine } from "@/server/pricing/price";
import type { MethodRule, PricingRules, ZoneRule } from "@/server/pricing/rules";

const TODAY = "2026-12-21";
const DAYS = { min: 1, max: 2 };

const ECONOMY: MethodRule = {
  code: "air_economy", name: "Air economy", description: "Best value for most parts", rateBasis: "per_kg", rateMinor: 126_000,
  minChargeMinor: 0, transitDays: { min: 4, max: 6 }, weightLimitGrams: 30_000, recommended: true,
};
const SEA: MethodRule = {
  code: "sea_freight", name: "Sea freight", description: "For heavy or bulky items", rateBasis: "per_cbm", rateMinor: 5_000_000,
  minChargeMinor: 130_000, transitDays: { min: 20, max: 30 }, weightLimitGrams: null, recommended: false,
};
const NAKURU: ZoneRule = { id: "z1", name: "Countrywide", towns: ["Nakuru"], feeMinor: 65_000, days: { min: 1, max: 3 }, timeLabel: "1-3 days", isPickup: false, pickupPoint: null };
const PICKUP: ZoneRule = { ...NAKURU, id: "z2", name: "Pickup", towns: [], feeMinor: 0, days: { min: 0, max: 0 }, isPickup: true, pickupPoint: "Industrial Area" };

const RULES: PricingRules = {
  country: "ke", timeZone: "Africa/Nairobi", volumetricDivisor: 5000, clearingFeeMinor: 50_000, handlingBp: 0, noWeightMeansQuote: true,
  exchangeRate: "35.2000", priceLockMinutes: 30, dispatchDays: DAYS, clearingDays: DAYS, skipSundaysHolidays: true, holidays: [],
  methods: [ECONOMY, SEA], zones: [NAKURU, PICKUP], dutyByCategory: { brakes: { dutyBp: 2500, vatBp: 1600 } },
};

const PADS: PriceLine = {
  productId: "p1", categoryId: "brakes", unitPriceMinor: 650_000, quantity: 1, stockLocation: "dubai", stockQty: 5,
  parcel: { weightGrams: 2100, lengthMm: 300, widthMm: 200, heightMm: 100 }, quoteRequired: false,
};
const LOCAL: PriceLine = { ...PADS, productId: "p2", stockLocation: "nairobi" };

describe("checkout options", () => {
  it("C-07: Nairobi stock with pickup costs the item price only", () => {
    const options = checkoutOptions({ lines: [LOCAL], zone: PICKUP, rules: RULES, today: TODAY });
    expect(options).toMatchObject({ mode: "pay", methods: [], price: { totalMinor: 650_000, deliveryMinor: 0, dutyVatMinor: 0, clearingMinor: 0, shipping: null } });
  });

  it("C-08: a 2.1 kg part by air economy to Nakuru adds up charge by charge", () => {
    const options = checkoutOptions({ lines: [PADS], zone: NAKURU, rules: RULES, today: TODAY });
    if (options.mode !== "pay") throw new Error("expected a price");
    const { price } = options;
    expect(options.method?.code).toBe("air_economy");
    expect(price.shipping).toMatchObject({ costMinor: 264_600, chargeableGrams: 2100 });
    // (6,500 + 2,646) x 25% x 1.16 = 2,652.34, rounded up to 2,653
    expect(price.dutyVatMinor).toBe(265_300);
    expect(price.totalMinor).toBe(650_000 + 264_600 + 265_300 + 50_000 + 65_000);
    expect(options.arrival.from < options.arrival.to).toBe(true);
  });

  it("C-09: choosing sea freight changes the price and the dates", () => {
    const air = checkoutOptions({ lines: [PADS], zone: NAKURU, rules: RULES, today: TODAY, methodCode: "air_economy" });
    const sea = checkoutOptions({ lines: [PADS], zone: NAKURU, rules: RULES, today: TODAY, methodCode: "sea_freight" });
    if (air.mode !== "pay" || sea.mode !== "pay") throw new Error("expected prices");
    expect(sea.price.shipping?.costMinor).toBe(130_000);
    expect(sea.price.totalMinor).toBeLessThan(air.price.totalMinor);
    expect(sea.arrival.from > air.arrival.to).toBe(true);
  });

  it("C-10: one item that needs a quote makes the whole order a quote request", () => {
    const options = checkoutOptions({ lines: [LOCAL, { ...PADS, quoteRequired: true }], zone: NAKURU, rules: RULES, today: TODAY });
    expect(options).toEqual({ mode: "quote", quoteProductIds: ["p1"] });
  });

  it("asks for a quote when no method can carry the weight, or a duty rate is missing", () => {
    const heavy = { ...PADS, quantity: 5, parcel: { ...PADS.parcel, weightGrams: 9000 } };
    expect(checkoutOptions({ lines: [heavy], zone: NAKURU, rules: { ...RULES, methods: [ECONOMY] }, today: TODAY }).mode).toBe("quote");
    expect(checkoutOptions({ lines: [PADS], zone: NAKURU, rules: { ...RULES, dutyByCategory: {} }, today: TODAY }).mode).toBe("quote");
  });

  it("falls back to a method that can carry the order when the chosen one cannot", () => {
    const heavy = { ...PADS, quantity: 5, parcel: { ...PADS.parcel, weightGrams: 9000 } };
    const options = checkoutOptions({ lines: [heavy], zone: NAKURU, rules: RULES, today: TODAY, methodCode: "air_economy" });
    if (options.mode !== "pay") throw new Error("expected a price");
    expect(options.method?.code).toBe("sea_freight");
    expect(options.methods.find(({ code }) => code === "air_economy")).toMatchObject({ available: false, unavailableReason: "Over the weight limit" });
  });

  it("a mixed cart pays one delivery fee and arrives with the Dubai items", () => {
    const mixed = checkoutOptions({ lines: [PADS, LOCAL], zone: NAKURU, rules: RULES, today: TODAY });
    const dubai = checkoutOptions({ lines: [PADS], zone: NAKURU, rules: RULES, today: TODAY });
    if (mixed.mode !== "pay" || dubai.mode !== "pay") throw new Error("expected prices");
    expect(mixed.price.deliveryMinor).toBe(65_000);
    expect(mixed.arrival).toEqual(dubai.arrival);
  });
});

describe("basket sent by the browser", () => {
  const id = "3f1c1f6e-5a43-4e0c-9b51-0d7a5a6d1c11";

  it("keeps only ids and quantities, never prices (C-13)", () => {
    expect(basketSchema.parse([{ productId: id, quantity: 2, unitPriceMinor: 1 }])).toEqual([{ productId: id, quantity: 2 }]);
  });

  it.each([[[]], [[{ productId: id, quantity: 0 }]], [[{ productId: id, quantity: 100 }]], [[{ productId: id, quantity: 1.5 }]], [[{ productId: id, quantity: 1 }, { productId: id, quantity: 1 }]]])(
    "refuses %j",
    (basket) => expect(basketSchema.safeParse(basket).success).toBe(false),
  );
});
