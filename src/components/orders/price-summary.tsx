import type { ReactElement } from "react";
import { Icon } from "@/components/ui/icon";
import { formatMoney } from "@/lib/money";
import type { PriceRow } from "@/lib/orders/price-rows";

interface PriceSummaryProps {
  readonly rows: readonly PriceRow[];
  readonly totalMinor: number;
  readonly totalLabel?: string;
  /** "3–9 Jan 2027". */
  readonly arrives?: string;
}

/** Charges, total and arrival dates (screens 4, 12, 13): checkout, order page and quote all use it. */
export function PriceSummary({ rows, totalMinor, totalLabel = "Total", arrives }: PriceSummaryProps): ReactElement {
  return (
    <div>
      <dl>
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 py-1.5 text-body-s">
            <dt className="min-w-0 text-gray-500">
              {row.label}
              {row.note ? <span className="block text-label text-gray-500">{row.note}</span> : null}
            </dt>
            <dd className="font-medium whitespace-nowrap text-black-900">{row.amount}</dd>
          </div>
        ))}
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-dashed border-gray-300 pt-3">
          <dt className="text-price font-bold">{totalLabel}</dt>
          <dd className="text-price font-bold whitespace-nowrap">{formatMoney(totalMinor)}</dd>
        </div>
      </dl>
      {arrives ? (
        <p className="mt-2 flex items-center gap-2 text-body-s font-semibold text-green-700">
          <Icon name="calendar" size={16} />
          Estimated arrival: {arrives}
        </p>
      ) : null}
    </div>
  );
}
