/**
 * Money is stored as integer minor units (cents) to avoid floating-point errors.
 * KES is shown without decimals: "KES 6,500".
 */
export type CurrencyCode = "KES";

/** Cents per shilling. */
const MINOR_PER_MAJOR = 100;
const PERCENT = 100;

const FORMATTERS: Readonly<Record<CurrencyCode, Intl.NumberFormat>> = {
  KES: new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0, minimumFractionDigits: 0 }),
};

export function formatMoney(amountMinor: number, currency: CurrencyCode = "KES"): string {
  if (!Number.isInteger(amountMinor)) throw new Error("amountMinor must be an integer number of minor units");
  return `${currency} ${FORMATTERS[currency].format(Math.round(amountMinor / MINOR_PER_MAJOR))}`;
}

/** Whole-unit helper for seed data and tests: toMinor(6500) === 650000. */
export function toMinor(amountMajor: number): number {
  return Math.round(amountMajor * MINOR_PER_MAJOR);
}

/** Percentage saved, rounded to the nearest whole number as in the designs: 7,800 → 6,500 is 17%. Null when there is no saving. */
export function discountPercent(priceMinor: number, compareAtMinor?: number | null): number | null {
  if (!compareAtMinor || compareAtMinor <= priceMinor) return null;
  return Math.round(((compareAtMinor - priceMinor) / compareAtMinor) * PERCENT);
}
