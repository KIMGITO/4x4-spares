import { z } from "zod";

/**
 * Shop, category, vehicle, laptops & phones and search pages share one URL format for filters:
 * ?make=toyota&category=brakes&condition=new_genuine&vehicle=toyota-land-cruiser-prado-150&year=2016&sort=price-asc&page=2
 * This module reads it (parseCatalogueQuery) and writes it (catalogueHref), so links and filters always agree.
 */

export const SORT_LABELS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
} as const;
export type SortKey = keyof typeof SORT_LABELS;
const SORT_KEYS = Object.keys(SORT_LABELS) as [SortKey, ...SortKey[]]; // keys of a const object

export const CONDITION_LABELS = {
  new_genuine: "New – genuine",
  new_aftermarket: "New – aftermarket",
  used_tested: "Used – tested",
  new_device: "Brand new",
  ex_uk: "Ex-UK (refurbished)",
} as const;
export type ConditionKey = keyof typeof CONDITION_LABELS;
export const PART_CONDITIONS: readonly ConditionKey[] = ["new_genuine", "new_aftermarket", "used_tested"];
export const DEVICE_CONDITIONS: readonly ConditionKey[] = ["new_device", "ex_uk"];

export const DEVICE_TYPE_LABELS = { laptop: "Laptops", phone: "Phones", tablet: "Tablets", accessory: "Accessories" } as const;
export type DeviceTypeKey = keyof typeof DEVICE_TYPE_LABELS;

/* eslint-disable ts-patterns/no-magic-numbers -- filter options from screen 7 are data */
/** RAM filter options in GB (screen 7). */
export const RAM_OPTIONS: readonly number[] = [8, 16, 32];
/** Storage filter options in GB; the last one means "this or more" (512GB+). */
export const STORAGE_OPTIONS: readonly number[] = [128, 256, 512];
/* eslint-enable ts-patterns/no-magic-numbers */

export const PAGE_SIZE = 12;

export interface CatalogueQuery {
  /** Vehicle makes (parts): toyota, nissan. */
  readonly make: readonly string[];
  /** Category slugs. */
  readonly category: readonly string[];
  readonly condition: readonly ConditionKey[];
  readonly type: readonly DeviceTypeKey[];
  /** Device brands, lowercase: hp, dell. */
  readonly brand: readonly string[];
  readonly ram: readonly number[];
  readonly storage: readonly number[];
  /** Price range in whole KES. */
  readonly min?: number;
  readonly max?: number;
  readonly vehicle?: string;
  readonly year?: number;
  /** Chassis number or code typed in the vehicle finder, e.g. GRJ150. */
  readonly chassis?: string;
  readonly q?: string;
  readonly sort: SortKey;
  readonly page: number;
}

export type SearchParamsRecord = Readonly<Record<string, string | readonly string[] | undefined>>;

const MAX_QUERY_LENGTH = 100;
const MAX_LIST_ITEMS = 20;
const MAX_SLUG_LENGTH = 80;
const MIN_YEAR = 1950;
const MAX_YEAR = 2100;

function toArray(value: string | readonly string[] | undefined): readonly string[] {
  if (value === undefined) return [];
  return typeof value === "string" ? [value] : value;
}

/** One or many values; anything else (bad types, unknown options) is dropped rather than failing the page. */
function list<T extends z.ZodType>(item: T): z.ZodType<z.infer<T>[]> {
  return z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((value) => toArray(value))
    .transform((values) => values.slice(0, MAX_LIST_ITEMS).flatMap((v) => {
      const parsed = item.safeParse(v);
      return parsed.success ? [parsed.data] : [];
    }));
}

/** Lowercase slug: letters, digits and single hyphens ("toyota-land-cruiser-prado-150"). */
// Accepts "prado-150"; rejects "Prado 150" and "../x". https://regex101.com/?regex=%5E%5Ba-z0-9%5D%2B(%3F%3A-%5Ba-z0-9%5D%2B)*%24&testString=prado-150
const SLUG = z.string().max(MAX_SLUG_LENGTH).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const POSITIVE_INT = z.coerce.number().int().positive();

function first(value: string | readonly string[] | undefined): string | undefined {
  return typeof value === "string" ? value : value?.[0];
}

function optional<T>(schema: z.ZodType<T>, value: string | readonly string[] | undefined): T | undefined {
  const raw = first(value);
  if (raw === undefined || raw === "") return undefined;
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

export function parseCatalogueQuery(params: SearchParamsRecord): CatalogueQuery {
  const q = optional(z.string().trim().min(1).max(MAX_QUERY_LENGTH), params.q);
  const chassis = optional(z.string().trim().min(1).max(MAX_SLUG_LENGTH), params.chassis);
  return {
    make: list(SLUG).parse(params.make),
    category: list(SLUG).parse(params.category),
    condition: list(z.enum(Object.keys(CONDITION_LABELS) as [ConditionKey, ...ConditionKey[]])).parse(params.condition),
    type: list(z.enum(Object.keys(DEVICE_TYPE_LABELS) as [DeviceTypeKey, ...DeviceTypeKey[]])).parse(params.type),
    brand: list(SLUG).parse(params.brand),
    ram: list(POSITIVE_INT).parse(params.ram),
    storage: list(POSITIVE_INT).parse(params.storage),
    min: optional(z.coerce.number().int().nonnegative(), params.min),
    max: optional(z.coerce.number().int().positive(), params.max),
    vehicle: optional(SLUG, params.vehicle),
    year: optional(z.coerce.number().int().min(MIN_YEAR).max(MAX_YEAR), params.year),
    chassis,
    q,
    sort: optional(z.enum(SORT_KEYS), params.sort) ?? "featured",
    page: optional(POSITIVE_INT, params.page) ?? 1,
  };
}

export const EMPTY_QUERY: CatalogueQuery = parseCatalogueQuery({});

/** Lowercase slug from a display name: "Land Cruiser" -> "land-cruiser". */
export function slugify(value: string): string {
  // Runs of anything other than a-z and 0-9 become one hyphen: "HP & Dell" -> "hp-dell".
  // https://regex101.com/?regex=%5B%5Ea-z0-9%5D%2B&testString=HP%20%26%20Dell
  const hyphenated = value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // Trims hyphens at either end: "-hp-" -> "hp"; "hp" is left alone.
  // https://regex101.com/?regex=%5E-%7C-%24&testString=-hp-
  return hyphenated.replace(/^-|-$/g, "");
}

/**
 * True when the make filter leaves out the vehicle's make (vehicle Toyota Prado, makes [mazda]). The make
 * the shopper picked wins and the vehicle is dropped, so a saved vehicle never hides another make (D-80).
 */
export function makesExcludeVehicle(makes: readonly string[], vehicleMake: string): boolean {
  return makes.length > 0 && !makes.includes(slugify(vehicleMake));
}

/** The query as URL search parameters, leaving out defaults so URLs stay short and canonical. */
export function toSearchParams(query: Partial<CatalogueQuery>): URLSearchParams {
  const params = new URLSearchParams();
  const lists: readonly (keyof CatalogueQuery)[] = ["make", "category", "condition", "type", "brand", "ram", "storage"];
  lists.forEach((key) => {
    const values = query[key];
    if (Array.isArray(values)) values.forEach((value) => params.append(key, String(value)));
  });
  const singles: readonly (keyof CatalogueQuery)[] = ["min", "max", "vehicle", "year", "chassis", "q"];
  singles.forEach((key) => {
    const value = query[key];
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  if (query.sort && query.sort !== "featured") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  return params;
}

/** A link to `path` with the current query changed by `changes`; any filter change goes back to page 1. */
export function catalogueHref(path: string, query: CatalogueQuery, changes: Partial<CatalogueQuery> = {}): string {
  const next = { ...query, page: 1, ...changes };
  const search = toSearchParams(next).toString();
  return search ? `${path}?${search}` : path;
}

/** Toggle one value in a list filter (for filter chips). */
export function toggled<T>(values: readonly T[], value: T): readonly T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}
