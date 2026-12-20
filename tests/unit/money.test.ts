/* eslint-disable ts-patterns/no-magic-numbers -- test inputs and expected values are literal data from the designs */
import { describe, expect, it } from "vitest";
import { discountPercent, formatMoney, toMinor } from "@/lib/money";

describe("formatMoney", () => {
  it("shows KES without decimals, with thousands separators (design: 'KES 6,500')", () => {
    expect(formatMoney(toMinor(6500))).toBe("KES 6,500");
    expect(formatMoney(toMinor(184_300))).toBe("KES 184,300");
    expect(formatMoney(0)).toBe("KES 0");
  });

  it("rejects fractional minor units, which would mean a float slipped into money maths", () => {
    expect(() => formatMoney(650000.5)).toThrow();
  });
});

describe("discountPercent", () => {
  it("rounds like the designs: 7,800 to 6,500 is 17%", () => {
    expect(discountPercent(toMinor(6500), toMinor(7800))).toBe(17);
  });

  it("is null when there is no saving", () => {
    expect(discountPercent(toMinor(6500))).toBeNull();
    expect(discountPercent(toMinor(6500), toMinor(6500))).toBeNull();
    expect(discountPercent(toMinor(6500), toMinor(6000))).toBeNull();
  });
});
