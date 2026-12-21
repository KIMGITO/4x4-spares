import type { ReactElement } from "react";
import { formatMoney } from "@/lib/money";
import { ItemRow } from "./item-row";

export interface OrderItem {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string | null;
  readonly quantity: number;
  /** Null while it waits for a quote; left out where prices are not shown (tracking link). */
  readonly unitPriceMinor?: number | null;
}

/** Items of a placed order: payment, confirmation, quote, order page and tracking. */
export function OrderItems({ items }: { readonly items: readonly OrderItem[] }): ReactElement {
  return (
    <ul className="mb-3 divide-y divide-gray-200 border-b border-gray-200">
      {items.map(({ id, name, imageUrl, quantity, unitPriceMinor }) => (
        <li key={id} className="py-2.5">
          <ItemRow
            name={name}
            imageUrl={imageUrl ?? "/brand/logo-colour.webp"}
            detail={`Qty ${quantity}`}
            trailing={unitPriceMinor === undefined ? null : <span className="text-body-s font-semibold whitespace-nowrap">{unitPriceMinor === null ? "On quote" : formatMoney(unitPriceMinor * quantity)}</span>}
          />
        </li>
      ))}
    </ul>
  );
}
