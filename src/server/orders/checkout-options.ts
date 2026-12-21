import type { DateRange, IsoDate } from "../pricing/calendar";
import { calendarOf, dubaiJourney, estimateArrival, type JourneyLeg, localJourney } from "../pricing/delivery";
import { needsQuote, type OrderPrice, type PriceLine, priceOrder, quoteShipment, type ShipmentQuote } from "../pricing/price";
import type { MethodCode, MethodRule, PricingRules, ZoneRule } from "../pricing/rules";

/** One shipping method on the Delivery & shipping step (screen 12). */
export interface MethodOption {
  readonly code: MethodCode;
  readonly name: string;
  readonly description: string;
  readonly recommended: boolean;
  readonly available: boolean;
  readonly unavailableReason?: string;
  readonly costMinor: number;
  readonly arrival: DateRange;
}

export interface PayableOptions {
  readonly mode: "pay";
  /** Empty when everything is in Nairobi stock. */
  readonly methods: readonly MethodOption[];
  /** The method the price is for; absent when nothing ships from Dubai. */
  readonly method?: MethodRule;
  readonly price: OrderPrice;
  readonly arrival: DateRange;
  readonly legs: readonly JourneyLeg[];
}

/** The order cannot be priced now: it is submitted unpaid and the admin prices it (flows.md, Checkout step 5). */
export interface QuoteOptions {
  readonly mode: "quote";
  readonly quoteProductIds: readonly string[];
}

export type CheckoutOptions = PayableOptions | QuoteOptions;

interface CheckoutInput {
  readonly lines: readonly PriceLine[];
  readonly zone: ZoneRule;
  readonly rules: PricingRules;
  readonly today: IsoDate;
  /** The customer's choice; the recommended method is used when it is missing or cannot carry the order. */
  readonly methodCode?: MethodCode;
}

/**
 * Everything the delivery step shows and the order stores. Checkout, placing the order and pricing it
 * again after the hold all call this, so the customer is charged exactly what was shown.
 */
export function checkoutOptions({ lines, zone, rules, today, methodCode }: CheckoutInput): CheckoutOptions {
  const quoteLines = lines.filter((line) => lineNeedsQuote(line, rules));
  if (quoteLines.length > 0) return { mode: "quote", quoteProductIds: quoteLines.map(({ productId }) => productId) };

  const calendar = calendarOf(rules);
  const dubaiLines = lines.filter((line) => line.stockLocation === "dubai");
  if (dubaiLines.length === 0) {
    const legs = localJourney(zone);
    return { mode: "pay", methods: [], price: priceOrder({ lines, zone }, rules), arrival: estimateArrival(today, legs, calendar), legs };
  }

  const shipments = rules.methods.map((method) => quoteShipment(dubaiLines, method, rules.volumetricDivisor));
  const method = chooseMethod(shipments, methodCode);
  // Too heavy for every method: the admin prices it.
  if (!method) return { mode: "quote", quoteProductIds: dubaiLines.map(({ productId }) => productId) };

  // Nairobi items travel with the Dubai parcel: one delivery, with the Dubai dates.
  const arrivalBy = (option: MethodRule): DateRange => estimateArrival(today, dubaiJourney(rules, option, zone), calendar);
  return {
    mode: "pay",
    methods: shipments.map((shipment) => toOption(shipment, arrivalBy(shipment.method))),
    method,
    price: priceOrder({ lines, method, zone }, rules),
    arrival: arrivalBy(method),
    legs: dubaiJourney(rules, method, zone),
  };
}

/** needsQuote, plus a Dubai item whose category has no duty rate: its final price is not known. */
function lineNeedsQuote(line: PriceLine, rules: PricingRules): boolean {
  return needsQuote(line, rules) || (line.stockLocation === "dubai" && !rules.dutyByCategory[line.categoryId]);
}

function chooseMethod(shipments: readonly ShipmentQuote[], wanted?: MethodCode): MethodRule | undefined {
  const usable = shipments.filter(({ available }) => available).map(({ method }) => method);
  return usable.find(({ code }) => code === wanted) ?? usable.find(({ recommended }) => recommended) ?? usable[0];
}

function toOption({ method, available, unavailableReason, costMinor }: ShipmentQuote, arrival: DateRange): MethodOption {
  const { code, name, description, recommended } = method;
  return { code, name, description, recommended, available, unavailableReason, costMinor, arrival };
}
