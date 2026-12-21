import Link from "next/link";
import type { ReactElement } from "react";
import { ChipRow, chipClass } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import type { ActiveFilter } from "@/lib/active-filters";
import { type CatalogueQuery, catalogueHref } from "@/lib/catalogue-query";
import { ClearVehicleLink } from "./vehicle-sync";

const removeChipClass = `${chipClass()} pr-2`;

interface ActiveFiltersProps {
  readonly filters: readonly ActiveFilter[];
  readonly path: string;
  readonly query: CatalogueQuery;
  readonly clearHref: string;
}

/**
 * "3 filters applied" with one chip per filter: tap a chip to remove it, or clear them all (D-71).
 * Shown above the results, so it is seen on phones where the filter panel sits below them. The chips
 * stay on one line and scroll sideways (D-79).
 */
export function ActiveFilters({ filters, path, query, clearHref }: ActiveFiltersProps): ReactElement | null {
  if (filters.length === 0) return null;
  return (
    <section aria-label="Applied filters" className="flex items-center gap-3 rounded-md border border-gray-200 bg-white px-3 py-2.5 md:px-4">
      <p className="shrink-0 text-label font-bold whitespace-nowrap md:text-body-s">
        {filters.length} {filters.length === 1 ? "filter" : "filters"} applied
      </p>
      <ChipRow className="flex-1">
        {filters.map((filter) => {
          const href = catalogueHref(path, query, filter.remove);
          const content = (
            <>
              {filter.label}
              <Icon name="close" size={12} strokeWidth={2.2} className="text-gray-500" />
            </>
          );
          return (
            <li key={filter.key} className="shrink-0">
              {filter.vehicle ? (
                <ClearVehicleLink href={href} className={removeChipClass} aria-label={`Remove filter: ${filter.label}`}>
                  {content}
                </ClearVehicleLink>
              ) : (
                <Link href={href} scroll={false} className={removeChipClass} aria-label={`Remove filter: ${filter.label}`}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ChipRow>
      <ClearVehicleLink href={clearHref} className="shrink-0 text-label font-bold whitespace-nowrap text-red-600 hover:text-red-700 md:text-body-s">
        Clear all
      </ClearVehicleLink>
    </section>
  );
}
