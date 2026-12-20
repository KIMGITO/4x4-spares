"use client";

import { type ReactElement, useMemo, useState } from "react";
import { Dropdown } from "@/components/ui/dropdown";
import { Icon } from "@/components/ui/icon";
import type { ProductDelivery } from "@/server/pricing/product-delivery";

/**
 * "Arrives 2–5 Jan by air" for the customer's town (flows.md, Product page step 2; test C-08).
 * Dates are calculated on the server for every zone; picking a town only switches between them.
 */
export function DeliveryEstimate({ delivery }: { readonly delivery: ProductDelivery }): ReactElement {
  const towns = useMemo(
    () => delivery.zones.flatMap((zone) => zone.towns.map((town) => ({ value: `${zone.id}:${town}`, label: town, zoneId: zone.id }))),
    [delivery.zones],
  );
  const [selected, setSelected] = useState(towns[0]?.value ?? "");
  const zone = delivery.zones.find((z) => z.id === towns.find((t) => t.value === selected)?.zoneId);

  return (
    <div className="flex flex-col gap-3 border-t border-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <span className="text-body-s font-semibold text-gray-700">Deliver to</span>
        <Dropdown label="Deliver to" options={towns} value={selected} onChange={setSelected} className="w-52" />
      </div>
      <ul className="flex flex-col gap-1 text-body-s" aria-live="polite">
        {delivery.quoteRequired ? (
          <li className="text-gray-700">Delivery dates come with your quote.</li>
        ) : (
          (zone?.options ?? []).map((option) => (
            <li key={option.method ?? "local"} className="flex items-center gap-1.5 font-semibold text-green-700">
              <Icon name="calendar" size={15} />
              {zone?.isPickup ? "Ready" : "Arrives"} {option.arrives}
              {option.method ? <span className="font-normal text-gray-500">by {option.method.toLowerCase()}</span> : null}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
