import { type IsoDate, formatDateRange } from "./calendar";
import { calendarOf, dubaiJourney, estimateArrival, localJourney } from "./delivery";
import { needsQuote, type PriceLine, quoteShipment } from "./price";
import type { PricingRules, ZoneRule } from "./rules";

/** One "Arrives ..." line on the product page. */
export interface ArrivalOption {
  /** Shipping method name for Dubai items ("Air economy"); absent for Nairobi stock. */
  readonly method?: string;
  readonly arrives: string;
}

export interface ZoneDelivery {
  readonly id: string;
  readonly name: string;
  readonly towns: readonly string[];
  readonly feeMinor: number;
  readonly timeLabel: string;
  readonly isPickup: boolean;
  readonly pickupPoint: string | null;
  readonly options: readonly ArrivalOption[];
}

export interface ProductDelivery {
  readonly quoteRequired: boolean;
  readonly zones: readonly ZoneDelivery[];
}

/**
 * Delivery estimates for one unit of a product, for every zone (flows.md, Product page step 2).
 * Dubai items get one line per shipping method that can carry them; Nairobi stock only the local leg.
 */
export function productDelivery(line: PriceLine, rules: PricingRules, today: IsoDate): ProductDelivery {
  const calendar = calendarOf(rules);
  const quoteRequired = needsQuote(line, rules);
  const methods = rules.methods.filter((method) => quoteShipment([line], method, rules.volumetricDivisor).available);
  const optionsFor = (zone: ZoneRule): readonly ArrivalOption[] => {
    if (quoteRequired) return [];
    if (line.stockLocation === "nairobi") return [{ arrives: formatDateRange(estimateArrival(today, localJourney(zone), calendar)) }];
    return methods.map((method) => ({
      method: method.name,
      arrives: formatDateRange(estimateArrival(today, dubaiJourney(rules, method, zone), calendar)),
    }));
  };
  return {
    quoteRequired,
    zones: rules.zones.map((zone) => ({
      id: zone.id,
      name: zone.name,
      towns: zone.towns,
      feeMinor: zone.feeMinor,
      timeLabel: zone.timeLabel,
      isPickup: zone.isPickup,
      pickupPoint: zone.pickupPoint,
      options: optionsFor(zone),
    })),
  };
}
