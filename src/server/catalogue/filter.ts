import {
  type CatalogueQuery,
  PAGE_SIZE,
  slugify,
  type SortKey,
  STORAGE_OPTIONS,
} from "@/lib/catalogue-query";

/**
 * Filtering, facet counts, sorting and search over catalogue items, as pure functions.
 * The items for a country and kind are loaded once (cached) by queries.ts; these functions then
 * answer every listing page. Swap for database-side filtering if the catalogue outgrows memory.
 */

export interface ItemFit {
  readonly vehicleSlug: string;
  readonly make: string;
  readonly model: string;
  readonly yearFrom: number;
  readonly yearTo: number;
}

export interface CatalogueItem {
  readonly id: string;
  readonly slug: string;
  readonly kind: "part" | "device";
  readonly name: string;
  readonly brand: string;
  readonly summary: string | null;
  readonly oemNumber: string | null;
  readonly oemSearch: string | null;
  readonly priceMinor: number;
  readonly compareAtMinor: number | null;
  readonly condition: string;
  readonly deviceType: string | null;
  readonly ramGb: number | null;
  readonly storageGb: number | null;
  readonly warrantyMonths: number | null;
  readonly label: string | null;
  readonly stockLocation: "nairobi" | "dubai";
  readonly stockQty: number;
  readonly lowStockAt: number;
  readonly quoteRequired: boolean;
  readonly featured: boolean;
  readonly sortOrder: number;
  readonly createdAtMs: number;
  /** Own category slug, plus the parent's when it is a sub-category. */
  readonly categorySlugs: readonly string[];
  /** Top-level category, used in the product URL (/ke/brakes/...). */
  readonly rootCategory: { readonly slug: string; readonly name: string };
  readonly category: { readonly slug: string; readonly name: string };
  readonly image: { readonly url: string; readonly alt: string; readonly width: number; readonly height: number } | null;
  readonly fits: readonly ItemFit[];
}

export type FacetKey = "make" | "category" | "condition" | "type" | "brand" | "ram" | "storage";
export type FacetCounts = Readonly<Record<FacetKey, Readonly<Record<string, number>>>>;

/** Scope set by the page itself (not by the visitor's filters): a category page, a vehicle page, deals. */
export interface ListingScope {
  readonly categorySlug?: string;
  readonly vehicleSlug?: string;
  readonly dealsOnly?: boolean;
}

const LARGEST_STORAGE = STORAGE_OPTIONS[STORAGE_OPTIONS.length - 1] ?? 0;
const MINOR_PER_SHILLING = 100;

/** Storage filter: exact size, except the largest option, which means "this or more" (512GB+). */
export function storageMatches(bucket: number, storageGb: number | null): boolean {
  if (storageGb === null) return false;
  return bucket === LARGEST_STORAGE ? storageGb >= bucket : storageGb === bucket;
}

/** Fits the vehicle, and the year when one is given. */
export function fitsVehicle(item: CatalogueItem, vehicleSlug: string, year?: number): boolean {
  return item.fits.some((fit) => fit.vehicleSlug === vehicleSlug && (year === undefined || (fit.yearFrom <= year && year <= fit.yearTo)));
}

export function inScope(item: CatalogueItem, scope: ListingScope): boolean {
  if (scope.categorySlug && !item.categorySlugs.includes(scope.categorySlug)) return false;
  if (scope.vehicleSlug && !fitsVehicle(item, scope.vehicleSlug)) return false;
  if (scope.dealsOnly && !(item.compareAtMinor && item.compareAtMinor > item.priceMinor)) return false;
  return true;
}

type Test = (item: CatalogueItem, query: CatalogueQuery) => boolean;

/** One test per filter group; an empty group passes everything. */
const FACET_TESTS: Readonly<Record<FacetKey, Test>> = {
  make: (item, q) => q.make.length === 0 || item.fits.some((fit) => q.make.includes(slugify(fit.make))),
  category: (item, q) => q.category.length === 0 || item.categorySlugs.some((slug) => q.category.includes(slug)),
  condition: (item, q) => q.condition.length === 0 || q.condition.some((c) => c === item.condition),
  type: (item, q) => q.type.length === 0 || q.type.some((t) => t === item.deviceType),
  brand: (item, q) => q.brand.length === 0 || q.brand.includes(slugify(item.brand)),
  ram: (item, q) => q.ram.length === 0 || (item.ramGb !== null && q.ram.includes(item.ramGb)),
  storage: (item, q) => q.storage.length === 0 || q.storage.some((bucket) => storageMatches(bucket, item.storageGb)),
};

const FACET_KEYS = Object.keys(FACET_TESTS) as readonly FacetKey[]; // keys of a const object

/** Filters that are not counted as facets: vehicle and year, price range, search text. */
function passesFixedFilters(item: CatalogueItem, query: CatalogueQuery): boolean {
  if (query.vehicle && !fitsVehicle(item, query.vehicle, query.year)) return false;
  if (query.min !== undefined && item.priceMinor < query.min * MINOR_PER_SHILLING) return false;
  if (query.max !== undefined && item.priceMinor > query.max * MINOR_PER_SHILLING) return false;
  if (query.q && searchScore(item, query.q) === 0) return false;
  return true;
}

/** Items matching every filter, except the facet group named in `except` (used for its counts). */
export function applyFilters(items: readonly CatalogueItem[], query: CatalogueQuery, except?: FacetKey): readonly CatalogueItem[] {
  return items.filter(
    (item) => passesFixedFilters(item, query) && FACET_KEYS.every((key) => key === except || FACET_TESTS[key](item, query)),
  );
}

/** The values each item offers for a facet group (an item can fit several makes). */
const FACET_VALUES: Readonly<Record<FacetKey, (item: CatalogueItem) => readonly string[]>> = {
  make: (item) => [...new Set(item.fits.map((fit) => slugify(fit.make)))],
  category: (item) => item.categorySlugs,
  condition: (item) => [item.condition],
  type: (item) => (item.deviceType ? [item.deviceType] : []),
  brand: (item) => [slugify(item.brand)],
  ram: (item) => (item.ramGb === null ? [] : [String(item.ramGb)]),
  storage: (item) => STORAGE_OPTIONS.filter((bucket) => storageMatches(bucket, item.storageGb)).map(String),
};

/** Make of the vehicle with this slug, read from the items that fit it. */
function vehicleMakeSlug(items: readonly CatalogueItem[], vehicleSlug: string): string | undefined {
  const fit = items.flatMap((item) => item.fits).find((f) => f.vehicleSlug === vehicleSlug);
  return fit ? slugify(fit.make) : undefined;
}

function countValues(items: readonly CatalogueItem[], key: FacetKey, keep: (value: string) => boolean = () => true): Record<string, number> {
  const counts: Record<string, number> = {};
  items.forEach((item) => {
    FACET_VALUES[key](item)
      .filter(keep)
      .forEach((value) => {
        counts[value] = (counts[value] ?? 0) + 1;
      });
  });
  return counts;
}

/**
 * How many results each filter option would give, with the other groups' filters applied
 * (so ticking "16GB" updates the brand counts, test C-03). Picking another make drops the selected
 * vehicle (D-80), so other makes are counted without it: a saved Toyota never shows Mazda as 0.
 */
export function facetCounts(items: readonly CatalogueItem[], query: CatalogueQuery): FacetCounts {
  const entries = FACET_KEYS.map((key) => {
    const ownMake = key === "make" && query.vehicle ? vehicleMakeSlug(items, query.vehicle) : undefined;
    if (!ownMake) return [key, countValues(applyFilters(items, query, key), key)] as const;
    const withoutVehicle = applyFilters(items, { ...query, vehicle: undefined, year: undefined }, key);
    const counts = {
      ...countValues(withoutVehicle, key, (value) => value !== ownMake),
      ...countValues(applyFilters(items, query, key), key, (value) => value === ownMake),
    };
    return [key, counts] as const;
  });
  return Object.fromEntries(entries) as FacetCounts; // every FacetKey is present: built from FACET_KEYS
}

const SORTERS: Readonly<Record<SortKey, (a: CatalogueItem, b: CatalogueItem) => number>> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder,
  "price-asc": (a, b) => a.priceMinor - b.priceMinor,
  "price-desc": (a, b) => b.priceMinor - a.priceMinor,
  newest: (a, b) => b.createdAtMs - a.createdAtMs,
};

/** Letters and digits only, lowercase: "04465-60320" -> "0446560320". */
export function searchKey(value: string): string {
  // Drops every character that is not a-z or 0-9: "GRJ 150" -> "grj150"; "abc" is unchanged.
  // https://regex101.com/?regex=%5B%5Ea-z0-9%5D&testString=04465-60320
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const OEM_MATCH_SCORE = 1000;
const WORD_MATCH_SCORE = 10;
const MIN_OEM_KEY_LENGTH = 4;

/**
 * Relevance of an item for a search. A matching part (OEM) number ranks first (test C-02);
 * otherwise every word must appear in the name, brand, summary, part number or a fitting vehicle.
 */
export function searchScore(item: CatalogueItem, query: string): number {
  const key = searchKey(query);
  if (item.oemSearch && key.length >= MIN_OEM_KEY_LENGTH && item.oemSearch.includes(key)) return OEM_MATCH_SCORE;
  const haystack = [item.name, item.brand, item.summary ?? "", item.oemNumber ?? "", item.category.name, ...item.fits.map((fit) => `${fit.make} ${fit.model}`)]
    .join(" ")
    .toLowerCase();
  // Splits the query on whitespace: "prado  pads" -> ["prado", "pads"].
  // https://regex101.com/?regex=%5Cs%2B&testString=prado%20%20pads
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0 || !words.every((word) => haystack.includes(word))) return 0;
  return WORD_MATCH_SCORE * words.length;
}

export interface Listing {
  readonly items: readonly CatalogueItem[];
  readonly total: number;
  readonly page: number;
  readonly pageCount: number;
  readonly facets: FacetCounts;
}

/** Scope, filter, count, sort (search relevance first when searching) and paginate. */
export function buildListing(all: readonly CatalogueItem[], scope: ListingScope, query: CatalogueQuery): Listing {
  const scoped = all.filter((item) => inScope(item, scope));
  const matches = applyFilters(scoped, query);
  const sorted = [...matches].sort((a, b) => {
    const relevance = query.q && query.sort === "featured" ? searchScore(b, query.q) - searchScore(a, query.q) : 0;
    return relevance || SORTERS[query.sort](a, b);
  });
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  return {
    items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: sorted.length,
    page,
    pageCount,
    facets: facetCounts(scoped, query),
  };
}

/**
 * "Often bought together": parts for the same vehicles first, then the same category, then featured.
 * Until there is order history to learn from, this is the closest honest match.
 */
export function relatedItems(all: readonly CatalogueItem[], product: { readonly id: string; readonly fits: readonly { readonly vehicleSlug: string }[]; readonly rootCategory: { readonly slug: string } }, count: number): readonly CatalogueItem[] {
  const vehicles = new Set(product.fits.map((fit) => fit.vehicleSlug));
  const others = all.filter((item) => item.id !== product.id && item.stockQty > 0 && !item.quoteRequired);
  const rank = (item: CatalogueItem): number => {
    if (item.fits.some((fit) => vehicles.has(fit.vehicleSlug))) return 0;
    if (item.categorySlugs.includes(product.rootCategory.slug)) return 1;
    return item.featured ? 2 : 3;
  };
  return [...others].sort((a, b) => rank(a) - rank(b) || a.sortOrder - b.sortOrder).slice(0, count);
}
