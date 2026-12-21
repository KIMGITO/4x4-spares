import { type CatalogueQuery, CONDITION_LABELS, DEVICE_TYPE_LABELS, slugify } from "./catalogue-query";
import { formatMoney, toMinor } from "./money";

export interface ActiveFilter {
  /** Stable key for React lists, e.g. "make:toyota". */
  readonly key: string;
  /** What the shopper sees, e.g. "Toyota" or "Up to KES 5,000". */
  readonly label: string;
  /** The query change that removes just this filter. */
  readonly remove: Partial<CatalogueQuery>;
  /** Removing the vehicle must also clear the saved vehicle, or it is put back. */
  readonly vehicle?: boolean;
}

export interface FilterNames {
  readonly makes: readonly string[];
  readonly categories: readonly {
    readonly slug: string;
    readonly name: string;
  }[];
  readonly brands: readonly string[];
  readonly vehicles: readonly {
    readonly slug: string;
    readonly make: string;
    readonly model: string;
  }[];
}

const TB = 1000;
const sizeLabel = (gb: number): string => (gb >= TB ? `${gb / TB}TB` : `${gb}GB`);

function priceLabel(min?: number, max?: number): string {
  if (min !== undefined && max !== undefined) return `${formatMoney(toMinor(min))} to ${formatMoney(toMinor(max))}`;
  if (min !== undefined) return `From ${formatMoney(toMinor(min))}`;
  return `Up to ${formatMoney(toMinor(max ?? 0))}`;
}

/**
 * Every filter the shopper has applied, in the order of the filter panel, each with the change that
 * removes it (D-71). The search text and sort order are not filters. Vehicle pages fix the vehicle, so
 * it is left out there.
 */
export function activeFilters(query: CatalogueQuery, names: FilterNames, options: { readonly fixedVehicle?: boolean } = {}): readonly ActiveFilter[] {
  const nameOf = (list: readonly string[], value: string): string => list.find((name) => slugify(name) === value) ?? value;
  const filters: ActiveFilter[] = [
    ...query.type.map((type) => ({
      key: `type:${type}`,
      label: DEVICE_TYPE_LABELS[type],
      remove: { type: query.type.filter((t) => t !== type) },
    })),
    ...query.brand.map((brand) => ({
      key: `brand:${brand}`,
      label: nameOf(names.brands, brand),
      remove: { brand: query.brand.filter((b) => b !== brand) },
    })),
    ...query.make.map((make) => ({
      key: `make:${make}`,
      label: nameOf(names.makes, make),
      remove: { make: query.make.filter((m) => m !== make) },
    })),
  ];
  if (query.vehicle && !options.fixedVehicle) {
    const vehicle = names.vehicles.find((v) => v.slug === query.vehicle);
    const name = vehicle ? `${vehicle.make} ${vehicle.model}` : query.vehicle;
    filters.push({
      key: "vehicle",
      label: query.year ? `${name}, ${query.year}` : name,
      remove: { vehicle: undefined, year: undefined },
      vehicle: true,
    });
  }
  filters.push(
    ...query.category.map((slug) => ({
      key: `category:${slug}`,
      label: names.categories.find((c) => c.slug === slug)?.name ?? slug,
      remove: { category: query.category.filter((c) => c !== slug) },
    })),
    ...query.condition.map((condition) => ({
      key: `condition:${condition}`,
      label: CONDITION_LABELS[condition],
      remove: { condition: query.condition.filter((c) => c !== condition) },
    })),
    ...query.ram.map((gb) => ({
      key: `ram:${gb}`,
      label: `${gb}GB RAM`,
      remove: { ram: query.ram.filter((r) => r !== gb) },
    })),
    ...query.storage.map((gb) => ({
      key: `storage:${gb}`,
      label: `${sizeLabel(gb)} storage`,
      remove: { storage: query.storage.filter((s) => s !== gb) },
    })),
  );
  if (query.min !== undefined || query.max !== undefined) {
    filters.push({
      key: "price",
      label: priceLabel(query.min, query.max),
      remove: { min: undefined, max: undefined },
    });
  }
  return filters;
}

/** "Clear all": the page with no filters, keeping only the search text. */
export function clearFiltersHref(path: string, query: Pick<CatalogueQuery, "q">): string {
  return query.q ? `${path}?q=${encodeURIComponent(query.q)}` : path;
}
