/* eslint-disable ts-patterns/no-magic-numbers -- rates, weights, dates and expected totals are test data */
import { describe, expect, it } from "vitest";
import { addWorkingDays, formatDateRange, todayIn, type WorkingCalendar } from "@/server/pricing/calendar";
import { calendarOf, dubaiJourney, estimateArrival, localJourney } from "@/server/pricing/delivery";
import {
  clearingAndHandling,
  dutyAndVat,
  MissingDutyRateError,
  needsQuote,
  type PriceLine,
  priceOrder,
  quoteShipment,
  roundUpToShilling,
  ShippingMethodRequiredError,
} from "@/server/pricing/price";
import { productDelivery } from "@/server/pricing/product-delivery";
import type { MethodRule, PricingRules, ZoneRule } from "@/server/pricing/rules";
import { chargeableGrams, volumetricGrams } from "@/server/pricing/weight";

const AIR_EXPRESS: MethodRule = {
  code: "air_express",
  name: "Air express",
  description: "Fastest, tracked flight",
  rateBasis: "per_kg",
  rateMinor: 200_000, // KES 2,000 per kg
  minChargeMinor: 0,
  transitDays: { min: 2, max: 3 },
  weightLimitGrams: 30_000,
  recommended: false,
};

const SEA: MethodRule = {
  code: "sea_freight",
  name: "Sea freight",
  description: "For heavy or bulky items",
  rateBasis: "per_cbm",
  rateMinor: 5_000_000, // KES 50,000 per m³
  minChargeMinor: 130_000, // KES 1,300
  transitDays: { min: 20, max: 35 },
  weightLimitGrams: null,
  recommended: false,
};

const NAIROBI: ZoneRule = {
  id: "z-nbo",
  name: "Nairobi",
  towns: ["Nairobi"],
  feeMinor: 35_000,
  days: { min: 0, max: 1 },
  timeLabel: "Same / next day",
  isPickup: false,
  pickupPoint: null,
};

const RULES: PricingRules = {
  country: "ke",
  timeZone: "Africa/Nairobi",
  volumetricDivisor: 5000,
  clearingFeeMinor: 50_000,
  handlingBp: 100, // 1%
  noWeightMeansQuote: true,
  exchangeRate: "35.2000",
  priceLockMinutes: 30,
  dispatchDays: { min: 1, max: 2 },
  clearingDays: { min: 2, max: 3 },
  skipSundaysHolidays: true,
  holidays: ["2026-12-25", "2026-12-26", "2027-01-01"],
  methods: [AIR_EXPRESS, SEA],
  zones: [NAIROBI],
  dutyByCategory: { brakes: { dutyBp: 2500, vatBp: 1600 } },
};

const BRAKE_PADS: PriceLine = {
  productId: "p1",
  categoryId: "brakes",
  unitPriceMinor: 650_000, // KES 6,500
  quantity: 1,
  stockLocation: "dubai",
  parcel: { weightGrams: 2100, lengthMm: 300, widthMm: 200, heightMm: 100 },
  quoteRequired: false,
  stockQty: 20,
};

describe("chargeable weight (flows.md: greater of actual and volumetric)", () => {
  it("volumetric grams = L x W x H in mm / divisor", () => {
    // 30 x 20 x 10 cm = 6000 cm³ / 5000 = 1.2 kg
    expect(volumetricGrams(BRAKE_PADS.parcel, 5000)).toBe(1200);
  });

  it("uses actual weight when it is greater", () => {
    expect(chargeableGrams(BRAKE_PADS.parcel, 5000)).toBe(2100);
  });

  it("uses volumetric weight for a light, bulky box", () => {
    // 40 x 40 x 30 cm = 48000 cm³ / 5000 = 9.6 kg
    expect(chargeableGrams({ weightGrams: 3000, lengthMm: 400, widthMm: 400, heightMm: 300 }, 5000)).toBe(9600);
  });

  it("is null without weight or a full box size", () => {
    expect(chargeableGrams({ weightGrams: null, lengthMm: 1, widthMm: 1, heightMm: 1 }, 5000)).toBeNull();
    expect(chargeableGrams({ weightGrams: 500, lengthMm: 100, widthMm: null, heightMm: 100 }, 5000)).toBeNull();
  });
});

describe("quote required", () => {
  it("is required when the product switch is on", () => {
    expect(needsQuote({ ...BRAKE_PADS, quoteRequired: true }, RULES)).toBe(true);
  });

  it("is required for a Dubai item without weight while the admin rule is on", () => {
    const noWeight = { ...BRAKE_PADS, parcel: { ...BRAKE_PADS.parcel, weightGrams: null } };
    expect(needsQuote(noWeight, RULES)).toBe(true);
    expect(needsQuote(noWeight, { ...RULES, noWeightMeansQuote: false })).toBe(false);
  });

  it("is required when the item is out of stock or more are ordered than are in stock", () => {
    expect(needsQuote({ ...BRAKE_PADS, stockQty: 0 }, RULES)).toBe(true);
    expect(needsQuote({ ...BRAKE_PADS, stockQty: 2, quantity: 3 }, RULES)).toBe(true);
    expect(needsQuote({ ...BRAKE_PADS, stockQty: 2, quantity: 2 }, RULES)).toBe(false);
  });

  it("is not required for Nairobi stock without weight (no international shipping)", () => {
    expect(needsQuote({ ...BRAKE_PADS, stockLocation: "nairobi", parcel: { ...BRAKE_PADS.parcel, weightGrams: null } }, RULES)).toBe(false);
  });
});

describe("shipping from Dubai", () => {
  it("air: rate per kg x chargeable weight", () => {
    // 2.1 kg x KES 2,000 = KES 4,200
    expect(quoteShipment([BRAKE_PADS], AIR_EXPRESS, 5000).costMinor).toBe(420_000);
  });

  it("sea: rate per m³ x volume, at least the minimum charge", () => {
    // 0.006 m³ x KES 50,000 = KES 300, below the KES 1,300 minimum
    expect(quoteShipment([BRAKE_PADS], SEA, 5000).costMinor).toBe(130_000);
    const gearbox: PriceLine = { ...BRAKE_PADS, parcel: { weightGrams: 60_000, lengthMm: 800, widthMm: 500, heightMm: 500 } };
    // 0.2 m³ x KES 50,000 = KES 10,000
    expect(quoteShipment([gearbox], SEA, 5000).costMinor).toBe(1_000_000);
  });

  it("is unavailable over the method's weight limit", () => {
    const heavy: PriceLine = { ...BRAKE_PADS, quantity: 15 }; // 31.5 kg
    const quote = quoteShipment([heavy], AIR_EXPRESS, 5000);
    expect(quote.available).toBe(false);
    expect(quote.chargeableGrams).toBe(31_500);
  });
});

describe("import duty & VAT (D-40, D-41)", () => {
  it("duty % x (item + its shipping share), plus VAT % on the duty, rounded up to a shilling", () => {
    // (6,500 + 2,650) x 25% = 2,287.50; VAT 16% of that = 366; total 2,653.50 -> 2,654
    expect(dutyAndVat([BRAKE_PADS], 265_000, RULES)).toBe(265_400);
  });

  it("shares shipping between lines by chargeable weight", () => {
    const filter: PriceLine = { ...BRAKE_PADS, productId: "p2", unitPriceMinor: 145_000, parcel: { weightGrams: 900, lengthMm: 100, widthMm: 100, heightMm: 100 } };
    // Total 3 kg; shipping 3,000 -> 2,100 to the pads and 900 to the filter.
    // Pads: (6,500 + 2,100) x 25% = 2,150 -> x 1.16 = 2,494. Filter: (1,450 + 900) x 25% = 587.5 -> x 1.16 = 681.5.
    expect(dutyAndVat([BRAKE_PADS, filter], 300_000, RULES)).toBe(roundUpToShilling(249_400 + 68_150));
  });

  it("refuses to price a category with no duty rate", () => {
    expect(() => dutyAndVat([{ ...BRAKE_PADS, categoryId: "unknown" }], 0, RULES)).toThrow(MissingDutyRateError);
  });
});

describe("clearing & handling", () => {
  it("fixed fee plus handling % of the Dubai items", () => {
    // 500 + 1% of 6,500 = 565
    expect(clearingAndHandling([BRAKE_PADS], RULES)).toBe(56_500);
  });

  it("is nothing for an order with no Dubai items", () => {
    expect(clearingAndHandling([], RULES)).toBe(0);
  });
});

describe("priceOrder (the only place an order total is computed)", () => {
  it("adds every charge for a Dubai order", () => {
    const price = priceOrder({ lines: [BRAKE_PADS], method: AIR_EXPRESS, zone: NAIROBI }, RULES);
    expect(price.itemsMinor).toBe(650_000);
    expect(price.shipping?.costMinor).toBe(420_000);
    expect(price.clearingMinor).toBe(56_500);
    expect(price.deliveryMinor).toBe(35_000);
    expect(price.totalMinor).toBe(650_000 + 420_000 + price.dutyVatMinor + 56_500 + 35_000);
  });

  it("charges Nairobi stock only items and local delivery, with no duty line", () => {
    const price = priceOrder({ lines: [{ ...BRAKE_PADS, stockLocation: "nairobi", quantity: 2 }], zone: NAIROBI }, RULES);
    expect(price.shipping).toBeNull();
    expect(price.dutyVatMinor).toBe(0);
    expect(price.clearingMinor).toBe(0);
    expect(price.totalMinor).toBe(1_300_000 + 35_000);
  });

  it("leaves quote-required lines out of the total and lists them", () => {
    const quoted = { ...BRAKE_PADS, productId: "engine", quoteRequired: true };
    const price = priceOrder({ lines: [BRAKE_PADS, quoted], method: AIR_EXPRESS, zone: NAIROBI }, RULES);
    expect(price.quoteLines).toEqual([quoted]);
    expect(price.itemsMinor).toBe(650_000);
  });

  it("needs a shipping method when anything ships from Dubai", () => {
    expect(() => priceOrder({ lines: [BRAKE_PADS], zone: NAIROBI }, RULES)).toThrow(ShippingMethodRequiredError);
  });

  it("subtracts a discount", () => {
    const price = priceOrder({ lines: [{ ...BRAKE_PADS, stockLocation: "nairobi" }], zone: NAIROBI, discountMinor: 50_000 }, RULES);
    expect(price.totalMinor).toBe(650_000 + 35_000 - 50_000);
  });
});

describe("working days (Sundays and public holidays skipped)", () => {
  const calendar: WorkingCalendar = calendarOf(RULES);

  it("same day on a Sunday means Monday", () => {
    // 20 Dec 2026 is a Sunday.
    expect(addWorkingDays("2026-12-20", 0, calendar)).toBe("2026-12-21");
  });

  it("skips Christmas, Boxing Day and the Sunday after", () => {
    expect(addWorkingDays("2026-12-24", 1, calendar)).toBe("2026-12-28");
  });

  it("counts every day when the admin turns skipping off", () => {
    expect(addWorkingDays("2026-12-24", 1, { skipSundaysHolidays: false, holidays: new Set() })).toBe("2026-12-25");
  });

  it("estimates a Dubai air delivery as a range", () => {
    // From Mon 21 Dec: min 1+2+2+0 = 5 working days, max 2+3+3+1 = 9 (skipping 25, 26, 27 Dec and 1, 3 Jan).
    const range = estimateArrival("2026-12-21", dubaiJourney(RULES, AIR_EXPRESS, NAIROBI), calendar);
    expect(range).toEqual({ from: "2026-12-29", to: "2027-01-04" });
    expect(formatDateRange(range)).toBe("29 Dec – 4 Jan");
  });

  it("estimates Nairobi stock with the local leg only", () => {
    expect(estimateArrival("2026-12-21", localJourney(NAIROBI), calendar)).toEqual({ from: "2026-12-21", to: "2026-12-22" });
  });
});

describe("date wording", () => {
  it("formats ranges the way the designs do", () => {
    expect(formatDateRange({ from: "2027-01-02", to: "2027-01-05" })).toBe("2–5 Jan");
    expect(formatDateRange({ from: "2027-01-03", to: "2027-01-09" }, { withYear: true })).toBe("3–9 Jan 2027");
    expect(formatDateRange({ from: "2026-12-29", to: "2027-01-02" }, { withYear: true })).toBe("29 Dec 2026 – 2 Jan 2027");
    expect(formatDateRange({ from: "2027-01-05", to: "2027-01-05" })).toBe("5 Jan");
  });

  it("takes today in Nairobi time, not UTC", () => {
    // 22:30 UTC on 20 Dec is 01:30 on 21 Dec in Nairobi (UTC+3).
    expect(todayIn("Africa/Nairobi", new Date("2026-12-20T22:30:00Z"))).toBe("2026-12-21");
  });
});

describe("productDelivery (product page estimate, C-08)", () => {
  it("gives one arrival line per Dubai method for each zone", () => {
    const delivery = productDelivery(BRAKE_PADS, RULES, "2026-12-21");
    expect(delivery.quoteRequired).toBe(false);
    expect(delivery.zones[0]?.options.map((o) => o.method)).toEqual(["Air express", "Sea freight"]);
    expect(delivery.zones[0]?.options[0]?.arrives).toBe("29 Dec – 4 Jan");
  });

  it("gives no dates for a quote-required item", () => {
    const delivery = productDelivery({ ...BRAKE_PADS, quoteRequired: true }, RULES, "2026-12-21");
    expect(delivery.quoteRequired).toBe(true);
    expect(delivery.zones[0]?.options).toEqual([]);
  });
});
