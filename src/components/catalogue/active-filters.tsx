import Link from "next/link";
import type { ReactElement } from "react";
import { Icon } from "@/components/ui/icon";
import type { ActiveFilter } from "@/lib/active-filters";
import { type CatalogueQuery, catalogueHref } from "@/lib/catalogue-query";
import { ClearVehicleLink } from "./vehicle-sync";

const chipClass =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-black-900 bg-white pr-2.5 pl-3.5 text-body-s font-semibold text-black-900 transition-colors duration-150 hover:bg-gray-100";

interface ActiveFiltersProps {
  readonly filters: readonly ActiveFilter[];
  readonly path: string;
  readonly query: CatalogueQuery;
  readonly clearHref: string;
}

/**
 * "3 filters applied" with one chip per filter: tap a chip to remove it, or clear them all (D-71).
 * Shown above the results, so it is seen on phones where the filter panel sits below them.
 */
export function ActiveFilters({ filters, path, query, clearHref }: ActiveFiltersProps): ReactElement | null {
  if (filters.length === 0) return null;
  return (
    <section aria-label="Applied filters" className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3">
      <p className="mr-1 text-body-s font-bold">
        {filters.length} {filters.length === 1 ? "filter" : "filters"} applied
      </p>
      <ul className="contents">
        {filters.map((filter) => {
          const href = catalogueHref(path, query, filter.remove);
          const content = (
            <>
              {filter.label}
              <Icon name="close" size={14} strokeWidth={2.2} className="text-gray-500" />
            </>
          );
          return (
            <li key={filter.key}>
              {filter.vehicle ? (
                <ClearVehicleLink href={href} className={chipClass} aria-label={`Remove filter: ${filter.label}`}>
                  {content}
                </ClearVehicleLink>
              ) : (
                <Link href={href} scroll={false} className={chipClass} aria-label={`Remove filter: ${filter.label}`}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <ClearVehicleLink href={clearHref} className="ml-auto text-body-s font-bold text-red-600 hover:text-red-700">
        Clear all
      </ClearVehicleLink>
    </section>
  );
}
