import type { ReactElement } from "react";
import { ChipRow } from "@/components/ui/chip";
import type { ActiveFilter } from "@/lib/active-filters";
import { type CatalogueQuery, catalogueHref } from "@/lib/catalogue-query";
import { RemoveFilterChip } from "./remove-filter-chip";
import { ClearVehicleLink } from "./vehicle-sync";

interface ActiveFiltersProps {
  readonly filters: readonly ActiveFilter[];
  readonly path: string;
  readonly query: CatalogueQuery;
  readonly clearHref: string;
}

/**
 * "3 filters applied" with one chip per filter: tap a chip to remove it, or clear them all (D-71).
 * Shown above the results, so it is seen on phones where the filter panel sits below them. The chips
 * stay on one line and scroll sideways (D-79); on phones that line is their own, under the count (D-91).
 */
export function ActiveFilters({ filters, path, query, clearHref }: ActiveFiltersProps): ReactElement | null {
  if (filters.length === 0) return null;
  return (
    <section aria-label="Applied filters" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-gray-200 bg-white px-3 py-2.5 md:flex-nowrap md:px-4">
      <p className="shrink-0 text-label font-bold whitespace-nowrap md:text-body-s">
        {filters.length} {filters.length === 1 ? "filter" : "filters"} applied
      </p>
      <ChipRow className="order-last basis-full md:order-none md:flex-1 md:basis-0">
        {filters.map((filter) => (
          <li key={filter.key} className="shrink-0">
            <RemoveFilterChip href={catalogueHref(path, query, filter.remove)} label={filter.label} clearsVehicle={filter.vehicle} />
          </li>
        ))}
      </ChipRow>
      <ClearVehicleLink href={clearHref} className="ml-auto shrink-0 py-1 text-label font-bold whitespace-nowrap text-red-600 hover:text-red-700 md:text-body-s">
        Clear all
      </ClearVehicleLink>
    </section>
  );
}
