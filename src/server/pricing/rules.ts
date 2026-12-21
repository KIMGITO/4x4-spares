/**
 * The admin's Shipping settings as plain data (Admin, Settings, Shipping; screen A9).
 * Loaded once per country by getPricingRules() and passed to the pure functions in this folder.
 */

/** Inclusive min-max, in working days. */
export interface DaySpan {
  readonly min: number;
  readonly max: number;
}

export type MethodCode = "air_express" | "air_economy" | "sea_freight" | "nairobi_stock";
export type RateBasis = "per_kg" | "per_cbm" | "local_only";

export interface MethodRule {
  readonly code: MethodCode;
  readonly name: string;
  readonly description: string;
  readonly rateBasis: RateBasis;
  /** KES minor units per kg or per cubic metre. */
  readonly rateMinor: number;
  readonly minChargeMinor: number;
  readonly transitDays: DaySpan;
  readonly weightLimitGrams: number | null;
  readonly recommended: boolean;
}

export interface ZoneRule {
  readonly id: string;
  readonly name: string;
  readonly towns: readonly string[];
  readonly feeMinor: number;
  readonly days: DaySpan;
  readonly timeLabel: string;
  readonly isPickup: boolean;
  readonly pickupPoint: string | null;
}

export interface DutyRule {
  /** Basis points: 2500 = 25%. */
  readonly dutyBp: number;
  readonly vatBp: number;
}

export interface PricingRules {
  readonly country: string;
  readonly timeZone: string;
  readonly volumetricDivisor: number;
  readonly clearingFeeMinor: number;
  readonly handlingBp: number;
  readonly noWeightMeansQuote: boolean;
  /** KES for 1 AED, as a decimal string; copied onto each order (D-06). */
  readonly exchangeRate: string;
  /** How long checkout holds a price. */
  readonly priceLockMinutes: number;
  readonly dispatchDays: DaySpan;
  readonly clearingDays: DaySpan;
  readonly skipSundaysHolidays: boolean;
  /** ISO dates. */
  readonly holidays: readonly string[];
  /** Active Dubai methods (air and sea), in admin order. Nairobi stock is not listed: it uses zones only. */
  readonly methods: readonly MethodRule[];
  readonly zones: readonly ZoneRule[];
  /** Duty per category id. */
  readonly dutyByCategory: Readonly<Record<string, DutyRule>>;
}

/** 100% in basis points. */
export const BASIS_POINTS = 10_000;
