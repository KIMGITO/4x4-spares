import type { ReactElement, ReactNode } from "react";
import { formatMoney } from "@/lib/money";
import type { ZoneRule } from "@/server/pricing/rules";

interface Column {
  readonly title: string;
  readonly time: string;
  readonly fee: string;
}

/** "Nairobi / Countrywide / Pickup" fee summary (screen 3), built from the delivery zones in Shipping settings. */
export function deliveryColumns(zones: readonly ZoneRule[]): readonly Column[] {
  const delivery = zones.filter((zone) => !zone.isPickup);
  const [home, ...others] = delivery;
  const pickup = zones.find((zone) => zone.isPickup);
  const fee = (minor: number): string => (minor === 0 ? "FREE" : formatMoney(minor));
  const columns: Column[] = [];
  if (home) columns.push({ title: home.name, time: home.timeLabel, fee: fee(home.feeMinor) });
  if (others.length > 0) {
    const min = Math.min(...others.map((zone) => zone.days.min));
    const max = Math.max(...others.map((zone) => zone.days.max));
    const cheapest = Math.min(...others.map((zone) => zone.feeMinor));
    columns.push({ title: "Countrywide", time: `${min}–${max} days`, fee: `${others.length > 1 ? "from " : ""}${fee(cheapest)}` });
  }
  if (pickup) columns.push({ title: "Pickup", time: pickup.pickupPoint ?? pickup.timeLabel, fee: fee(pickup.feeMinor) });
  return columns;
}

/** The pink delivery box; the arrival estimate (a client part) goes underneath as children. */
export function DeliveryFees({ zones, children }: { readonly zones: readonly ZoneRule[]; readonly children?: ReactNode }): ReactElement {
  return (
    <section aria-label="Delivery" className="rounded-md border border-red-50 bg-red-50/60">
      <ul className="grid grid-cols-3 divide-x divide-red-50 py-3 text-center">
        {deliveryColumns(zones).map((column) => (
          <li key={column.title} className="px-2">
            <p className="text-body-s font-bold">{column.title}</p>
            <p className="text-label text-gray-500">{column.time}</p>
            <p className="mt-1 text-body-s font-bold">{column.fee}</p>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
