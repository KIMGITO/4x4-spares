import { addWorkingDays, type DateRange, type IsoDate, type WorkingCalendar } from "./calendar";
import type { DaySpan, MethodRule, PricingRules, ZoneRule } from "./rules";

/**
 * Estimated arrival = today + Dubai dispatch + transit for the method + Kenya clearing + local delivery,
 * in working days (flows.md, Delivery estimate). Items in Nairobi stock only take the local leg.
 */

/** One step of the journey, as shown in "Your parcel's journey" at checkout and on tracking. */
export interface JourneyLeg {
  readonly key: "dispatch" | "transit" | "clearing" | "local";
  readonly label: string;
  readonly days: DaySpan;
}

export function calendarOf(rules: Pick<PricingRules, "skipSundaysHolidays" | "holidays">): WorkingCalendar {
  return { skipSundaysHolidays: rules.skipSundaysHolidays, holidays: new Set(rules.holidays) };
}

const AIR_TRANSIT_LABEL = "Flight to Nairobi";
const SEA_TRANSIT_LABEL = "Sea freight to Kenya";

/** The legs from Dubai to the customer for a method and zone. */
export function dubaiJourney(rules: Pick<PricingRules, "dispatchDays" | "clearingDays">, method: MethodRule, zone: ZoneRule): readonly JourneyLeg[] {
  return [
    { key: "dispatch", label: "Packed in Dubai", days: rules.dispatchDays },
    { key: "transit", label: method.rateBasis === "per_cbm" ? SEA_TRANSIT_LABEL : AIR_TRANSIT_LABEL, days: method.transitDays },
    { key: "clearing", label: "Customs cleared", days: rules.clearingDays },
    { key: "local", label: zone.isPickup ? "Ready for pickup" : "Delivered to you", days: zone.days },
  ];
}

/** Nairobi stock: only the local leg. */
export function localJourney(zone: ZoneRule): readonly JourneyLeg[] {
  return [{ key: "local", label: zone.isPickup ? "Ready for pickup" : "Delivered to you", days: zone.days }];
}

/** Earliest and latest arrival after `today` for a journey. */
export function estimateArrival(today: IsoDate, legs: readonly JourneyLeg[], calendar: WorkingCalendar): DateRange {
  const min = legs.reduce((total, leg) => total + leg.days.min, 0);
  const max = legs.reduce((total, leg) => total + leg.days.max, 0);
  return { from: addWorkingDays(today, min, calendar), to: addWorkingDays(today, max, calendar) };
}

