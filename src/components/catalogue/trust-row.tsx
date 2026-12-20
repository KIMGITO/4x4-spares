import type { ReactElement } from "react";
import { FeatureTile } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import type { ZoneRule } from "@/server/pricing/rules";

/**
 * "100% genuine parts, Fast delivery, Expert support, Secure payment" (screens 1, 2, 6).
 * Delivery times come from the delivery zones in Shipping settings, never hard-coded.
 */
export function TrustRow({ zones, className }: { readonly zones: readonly ZoneRule[]; readonly className?: string }): ReactElement {
  return (
    <ul className={cn("grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4", className)}>
      <li>
        <FeatureTile icon="shield" title="100% genuine parts" className="h-full">
          <span className="hidden md:inline">Japanese OEM and trusted brands</span>
        </FeatureTile>
      </li>
      <li>
        <FeatureTile icon="truck" title="Fast delivery" className="h-full">
          <span className="hidden md:inline">{deliverySummary(zones)}</span>
        </FeatureTile>
      </li>
      <li>
        <FeatureTile icon="support" title="Expert support" className="h-full">
          <span className="hidden md:inline">We confirm fit by chassis number</span>
        </FeatureTile>
      </li>
      <li>
        <FeatureTile icon="lock" title="Secure payment" className="h-full">
          <span className="hidden md:inline">M-Pesa or card, secured by Paystack</span>
        </FeatureTile>
      </li>
    </ul>
  );
}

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
