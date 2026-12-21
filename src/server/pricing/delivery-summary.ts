import type { ZoneRule } from "./rules";

/** "Nairobi same / next day, countrywide 1–3 days", from the zones. */
export function deliverySummary(zones: readonly ZoneRule[]): string {
  const delivery = zones.filter((zone) => !zone.isPickup);
  const [first, ...rest] = delivery;
  if (!first) return "Delivery across Kenya";
  if (rest.length === 0) return `${first.name} ${first.timeLabel.toLowerCase()}`;
  const min = Math.min(...rest.map((zone) => zone.days.min));
  const max = Math.max(...rest.map((zone) => zone.days.max));
  return `${first.name} ${first.timeLabel.toLowerCase()}, countrywide ${min}–${max} days`;
}
