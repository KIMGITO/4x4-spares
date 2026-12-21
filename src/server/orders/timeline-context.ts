import "server-only";
import type { CountryCode } from "@/lib/countries";
import { todayIn } from "@/server/pricing/calendar";
import { calendarOf } from "@/server/pricing/delivery";
import { getPricingRules } from "@/server/pricing/load";
import type { TimelineContext } from "./timeline";

/** Today, time zone and holidays for a country, from the admin's Shipping settings. */
export async function getTimelineContext(country: CountryCode): Promise<TimelineContext> {
  const rules = await getPricingRules(country);
  return { timeZone: rules.timeZone, calendar: calendarOf(rules), today: todayIn(rules.timeZone, new Date()) };
}
