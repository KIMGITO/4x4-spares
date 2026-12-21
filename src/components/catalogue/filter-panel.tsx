import type { ReactElement, ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form";
import { controlClass } from "@/components/ui/control";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/layout";
import { clearFiltersHref } from "@/lib/active-filters";
import { cn } from "@/lib/cn";
import {
  type CatalogueQuery,
  CONDITION_LABELS,
  DEVICE_CONDITIONS,
  DEVICE_TYPE_LABELS,
  type DeviceTypeKey,
  PART_CONDITIONS,
  RAM_OPTIONS,
  slugify,
  STORAGE_OPTIONS,
  toSearchParams,
} from "@/lib/catalogue-query";
import type { VehicleOption } from "@/lib/vehicles";
import type { FacetCounts } from "@/server/catalogue/filter";
import { AutoSubmitForm } from "./auto-submit-form";
import { ClearVehicleLink } from "./vehicle-sync";
import { VehicleFilterFields } from "./vehicle-filter-fields";

export interface FilterOptions {
  readonly makes: readonly string[];
  readonly categories: readonly {
    readonly slug: string;
    readonly name: string;
  }[];
  readonly vehicles: readonly VehicleOption[];
  readonly brands: readonly string[];
}

interface FilterPanelProps {
  readonly kind: "part" | "device";
  /** This page's path: the form submits here. */
  readonly action: string;
  readonly query: CatalogueQuery;
  readonly facets: FacetCounts;
  readonly options: FilterOptions;
  /** Category pages already fix the category; vehicle pages fix the vehicle. */
  readonly showCategory?: boolean;
  readonly showVehicle?: boolean;
  readonly requestPartPath: string;
  /** How many filters are applied, shown next to the heading. */
  readonly appliedCount?: number;
}

const TB = 1000;
const storageLabel = (gb: number, last: boolean): string => {
  const size = gb >= TB ? `${gb / TB}TB` : `${gb}GB`;
  return last ? `${size}+` : size;
};

/**
 * Shop filters (screens 2 and 7). A plain GET form: every change reloads the page with the new
 * URL, so results are server-rendered and shareable. Counts show how many results each option gives.
 */
export function FilterPanel({
  kind,
  action,
  query,
  facets,
  options,
  showCategory = true,
  showVehicle = true,
  requestPartPath,
  appliedCount = 0,
}: FilterPanelProps): ReactElement {
  const conditions = kind === "part" ? PART_CONDITIONS : DEVICE_CONDITIONS;
  const lastStorage = STORAGE_OPTIONS[STORAGE_OPTIONS.length - 1];
  return (
    <Card id="filters" className="scroll-mt-4 self-start">
      {/* Keyed by the URL: checkboxes take their state from it only when created, so the form is rebuilt when it changes. */}
      <AutoSubmitForm key={toSearchParams(query).toString()} action={action} aria-label="Filters">
        {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
        {query.sort !== "featured" ? <input type="hidden" name="sort" value={query.sort} /> : null}
        {!showVehicle && query.year ? <input type="hidden" name="year" value={query.year} /> : null}

        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3.5">
          <h2 className="flex items-center gap-2 text-body font-bold">
            <Icon name="filter" size={18} />
            Filters
            {appliedCount > 0 ? <span className="rounded-xs bg-red-600 px-1.5 text-label font-bold text-white">{appliedCount}</span> : null}
          </h2>
          <ClearVehicleLink href={clearFiltersHref(action, query)} className="text-body-s font-bold text-red-600 hover:text-red-700">
            Clear all
          </ClearVehicleLink>
        </div>

        {kind === "device" ? (
          <FilterGroup title="Type">
            {(Object.keys(DEVICE_TYPE_LABELS) as DeviceTypeKey[]).map((type) => (
              <Checkbox key={type} name="type" value={type} label={DEVICE_TYPE_LABELS[type]} defaultChecked={query.type.includes(type)} count={facets.type[type] ?? 0} />
            ))}
          </FilterGroup>
        ) : null}

        {kind === "device" ? (
          <FilterGroup title="Brand">
            {options.brands.map((brand) => (
              <Checkbox key={brand} name="brand" value={slugify(brand)} label={brand} defaultChecked={query.brand.includes(slugify(brand))} count={facets.brand[slugify(brand)] ?? 0} />
            ))}
          </FilterGroup>
        ) : null}

        {/* Vehicle pages fix the vehicle, so its make is fixed too. */}
        {kind === "part" && showVehicle ? (
          <FilterGroup title="Make">
            {options.makes.map((make) => (
              <Checkbox key={make} name="make" value={slugify(make)} label={make} defaultChecked={query.make.includes(slugify(make))} count={facets.make[slugify(make)] ?? 0} />
            ))}
          </FilterGroup>
        ) : null}

        {kind === "part" && showVehicle ? (
          <FilterGroup title="Vehicle">
            <VehicleFilterFields vehicles={options.vehicles} vehicle={query.vehicle} year={query.year} />
          </FilterGroup>
        ) : null}

        {kind === "part" && showCategory ? (
          <FilterGroup title="Category">
            {options.categories.map((category) => (
              <Checkbox key={category.slug} name="category" value={category.slug} label={category.name} defaultChecked={query.category.includes(category.slug)} count={facets.category[category.slug] ?? 0} />
            ))}
          </FilterGroup>
        ) : null}

        {kind === "device" ? (
          <>
            <FilterGroup title="Condition">
              {conditions.map((condition) => (
                <Checkbox key={condition} name="condition" value={condition} label={CONDITION_LABELS[condition]} defaultChecked={query.condition.includes(condition)} count={facets.condition[condition] ?? 0} />
              ))}
            </FilterGroup>
            <FilterGroup title="RAM">
              {RAM_OPTIONS.map((gb) => (
                <Checkbox key={gb} name="ram" value={gb} label={`${gb}GB`} defaultChecked={query.ram.includes(gb)} count={facets.ram[String(gb)] ?? 0} />
              ))}
            </FilterGroup>
            <FilterGroup title="Storage">
              {STORAGE_OPTIONS.map((gb) => (
                <Checkbox key={gb} name="storage" value={gb} label={storageLabel(gb, gb === lastStorage)} defaultChecked={query.storage.includes(gb)} count={facets.storage[String(gb)] ?? 0} />
              ))}
            </FilterGroup>
          </>
        ) : null}

        <FilterGroup title="Price (KES)">
          <div aria-hidden className="mx-1 mb-3 h-1 rounded-full bg-red-600" />
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="sr-only">Lowest price in KES</span>
              <input type="number" name="min" min={0} inputMode="numeric" placeholder="Min" defaultValue={query.min} className={cn(controlClass, "h-11")} />
            </label>
            <label>
              <span className="sr-only">Highest price in KES</span>
              <input type="number" name="max" min={0} inputMode="numeric" placeholder="Max" defaultValue={query.max} className={cn(controlClass, "h-11")} />
            </label>
          </div>
        </FilterGroup>

        {kind === "part" ? (
          <FilterGroup title="Condition">
            {conditions.map((condition) => (
              <Checkbox key={condition} name="condition" value={condition} label={CONDITION_LABELS[condition]} defaultChecked={query.condition.includes(condition)} count={facets.condition[condition] ?? 0} />
            ))}
          </FilterGroup>
        ) : null}

        <noscript>
          <div className="px-4 pb-4">
            <button type="submit" className="h-10 w-full rounded-sm bg-black-900 text-body-s font-bold text-white">
              Apply filters
            </button>
          </div>
        </noscript>
      </AutoSubmitForm>

      {kind === "part" ? (
        <div className="m-3 rounded-md bg-black-950 p-4 text-white">
          <p className="font-display text-h3 font-extrabold">Not sure it fits?</p>
          <p className="mt-1 text-body-s text-gray-200">Send your chassis number and we will confirm the exact part.</p>
          <ButtonLink href={requestPartPath} size="sm" className="mt-3">
            Request a part
          </ButtonLink>
        </div>
      ) : null}
    </Card>
  );
}

function FilterGroup({ title, children }: { readonly title: string; readonly children: ReactNode }): ReactElement {
  return (
    <fieldset className="border-b border-gray-200 px-4 py-4 last:border-b-0">
      <legend className="float-left mb-2 w-full text-body font-bold">{title}</legend>
      <div className="clear-left flex flex-col">{children}</div>
    </fieldset>
  );
}
