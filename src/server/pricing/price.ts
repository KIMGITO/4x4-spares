import { BASIS_POINTS, type MethodRule, type PricingRules, type ZoneRule } from "./rules";
import { chargeableGrams, type Parcel, volumeMm3 } from "./weight";

/**
 * Order total = items + shipping from Dubai + import duty & VAT + clearing & handling + local delivery - discounts.
 * flows.md "How the total is calculated", decisions D-40 and D-41. All amounts are KES minor units.
 */

export interface PriceLine {
  readonly productId: string;
  readonly categoryId: string;
  /** Unit price, VAT included. */
  readonly unitPriceMinor: number;
  readonly quantity: number;
  readonly stockLocation: "nairobi" | "dubai";
  readonly parcel: Parcel;
  /** The admin's "quote required" switch on the product. */
  readonly quoteRequired: boolean;
  /** Units in stock; ordering more needs a quote. */
  readonly stockQty: number;
}

/** Charges are rounded up to whole shillings: prices are shown without cents. */
const MINOR_PER_SHILLING = 100;
const GRAMS_PER_KG = 1000;
const MM3_PER_CBM = 1_000_000_000;

export function roundUpToShilling(minor: number): number {
  return Math.ceil(minor / MINOR_PER_SHILLING) * MINOR_PER_SHILLING;
}

function lineValue(line: PriceLine): number {
  return line.unitPriceMinor * line.quantity;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/**
 * True when the item cannot be priced at checkout and goes to the admin as a quote request:
 * the product's switch is on, there is not enough stock, or it ships from Dubai without weight and
 * box size (and the admin rule is on). flows.md: "no weight, bulky, out of stock".
 */
export function needsQuote(line: PriceLine, rules: Pick<PricingRules, "noWeightMeansQuote" | "volumetricDivisor">): boolean {
  if (line.quoteRequired || line.quantity > line.stockQty) return true;
  if (line.stockLocation !== "dubai") return false;
  return rules.noWeightMeansQuote && chargeableGrams(line.parcel, rules.volumetricDivisor) === null;
}

export interface ShipmentQuote {
  readonly method: MethodRule;
  readonly available: boolean;
  /** Why a method cannot be used, for the checkout list. */
  readonly unavailableReason?: string;
  readonly costMinor: number;
  readonly chargeableGrams: number;
}

/** Total chargeable weight of the Dubai lines (every line must have a weight; check needsQuote first). */
export function shipmentGrams(lines: readonly PriceLine[], divisor: number): number {
  return sum(lines.map((line) => (chargeableGrams(line.parcel, divisor) ?? 0) * line.quantity));
}

/** Cost of sending the Dubai lines by one method: rate x chargeable weight (air) or x volume (sea), at least the minimum charge. */
export function quoteShipment(dubaiLines: readonly PriceLine[], method: MethodRule, divisor: number): ShipmentQuote {
  const grams = shipmentGrams(dubaiLines, divisor);
  if (method.weightLimitGrams !== null && grams > method.weightLimitGrams) {
    return { method, available: false, unavailableReason: "Over the weight limit", costMinor: 0, chargeableGrams: grams };
  }
  const raw =
    method.rateBasis === "per_cbm"
      ? (method.rateMinor * sum(dubaiLines.map((line) => (volumeMm3(line.parcel) ?? 0) * line.quantity))) / MM3_PER_CBM
      : (method.rateMinor * grams) / GRAMS_PER_KG;
  return { method, available: true, costMinor: roundUpToShilling(Math.max(raw, method.minChargeMinor)), chargeableGrams: grams };
}

export class MissingDutyRateError extends Error {
  constructor(categoryId: string) {
    super(`No import duty rate is set for category ${categoryId}. Set it in Admin, Settings, Shipping.`);
    this.name = "MissingDutyRateError";
  }
}

/**
 * Import duty & VAT for the Dubai lines (D-40, D-41): duty % x (item value + its share of the shipping),
 * plus VAT % on that duty. Shipping is shared out by chargeable weight.
 */
export function dutyAndVat(dubaiLines: readonly PriceLine[], shippingMinor: number, rules: Pick<PricingRules, "dutyByCategory" | "volumetricDivisor">): number {
  const totalGrams = shipmentGrams(dubaiLines, rules.volumetricDivisor);
  const perLine = dubaiLines.map((line) => {
    const duty = rules.dutyByCategory[line.categoryId];
    if (!duty) throw new MissingDutyRateError(line.categoryId);
    const lineGrams = (chargeableGrams(line.parcel, rules.volumetricDivisor) ?? 0) * line.quantity;
    const shippingShare = totalGrams > 0 ? (shippingMinor * lineGrams) / totalGrams : 0;
    const dutyMinor = ((lineValue(line) + shippingShare) * duty.dutyBp) / BASIS_POINTS;
    return dutyMinor + (dutyMinor * duty.vatBp) / BASIS_POINTS;
  });
  return roundUpToShilling(sum(perLine));
}

/** Clearing & handling: a fixed fee per order plus handling % of the Dubai items' value; nothing for Nairobi-only orders. */
export function clearingAndHandling(dubaiLines: readonly PriceLine[], rules: Pick<PricingRules, "clearingFeeMinor" | "handlingBp">): number {
  if (dubaiLines.length === 0) return 0;
  return roundUpToShilling(rules.clearingFeeMinor + (sum(dubaiLines.map(lineValue)) * rules.handlingBp) / BASIS_POINTS);
}

export interface OrderPriceInput {
  readonly lines: readonly PriceLine[];
  /** Required when any line ships from Dubai. */
  readonly method?: MethodRule;
  readonly zone: ZoneRule;
  readonly discountMinor?: number;
}

export interface OrderPrice {
  readonly itemsMinor: number;
  readonly itemCount: number;
  readonly shipping: ShipmentQuote | null;
  readonly dutyVatMinor: number;
  readonly clearingMinor: number;
  readonly deliveryMinor: number;
  readonly discountMinor: number;
  readonly totalMinor: number;
  /** Lines that go to the admin for a price instead (flows.md, Quote requests). */
  readonly quoteLines: readonly PriceLine[];
}

export class ShippingMethodRequiredError extends Error {
  constructor() {
    super("Choose a shipping method for items shipped from Dubai.");
    this.name = "ShippingMethodRequiredError";
  }
}

export class ShippingMethodUnavailableError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "ShippingMethodUnavailableError";
  }
}

/**
 * The final price of an order, charge by charge. Used by checkout, payment (server recalculation),
 * quotes and tracking: never compute any of these charges anywhere else.
 */
export function priceOrder(input: OrderPriceInput, rules: PricingRules): OrderPrice {
  const quoteLines = input.lines.filter((line) => needsQuote(line, rules));
  const priced = input.lines.filter((line) => !needsQuote(line, rules));
  const dubaiLines = priced.filter((line) => line.stockLocation === "dubai");

  const shipping = dubaiLines.length > 0 ? shipmentFor(dubaiLines, input.method, rules.volumetricDivisor) : null;
  const shippingMinor = shipping?.costMinor ?? 0;
  const itemsMinor = sum(priced.map(lineValue));
  const dutyVatMinor = dutyAndVat(dubaiLines, shippingMinor, rules);
  const clearingMinor = clearingAndHandling(dubaiLines, rules);
  const deliveryMinor = priced.length > 0 ? input.zone.feeMinor : 0;
  const discountMinor = input.discountMinor ?? 0;
  return {
    itemsMinor,
    itemCount: sum(priced.map((line) => line.quantity)),
    shipping,
    dutyVatMinor,
    clearingMinor,
    deliveryMinor,
    discountMinor,
    totalMinor: itemsMinor + shippingMinor + dutyVatMinor + clearingMinor + deliveryMinor - discountMinor,
    quoteLines,
  };
}

function shipmentFor(dubaiLines: readonly PriceLine[], method: MethodRule | undefined, divisor: number): ShipmentQuote {
  if (!method) throw new ShippingMethodRequiredError();
  const quote = quoteShipment(dubaiLines, method, divisor);
  if (!quote.available) throw new ShippingMethodUnavailableError(quote.unavailableReason ?? "Method unavailable");
  return quote;
}
