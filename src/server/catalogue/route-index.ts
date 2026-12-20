import { createDb } from "../db";

/**
 * Which catalogue URLs exist, for the proxy's 404 check (decisions D-34, D-42).
 * The proxy runs before rendering, so it can still answer 404; a page cannot once streaming starts.
 * Kept in memory for a minute per server instance: a new product can 404 for up to a minute.
 */
export interface RouteIndex {
  readonly categories: ReadonlySet<string>;
  /** "brakes/prado-150-front-brake-pads": top-level category slug and product slug. */
  readonly products: ReadonlySet<string>;
  readonly vehicles: ReadonlySet<string>;
}

const TTL_MS = 60_000;

let cached: { readonly at: number; readonly index: Promise<RouteIndex> } | null = null;

async function loadIndex(): Promise<RouteIndex> {
  const db = createDb();
  const [categories, products, vehicles] = await Promise.all([
    db.category.findMany({ select: { slug: true } }),
    db.product.findMany({ where: { hidden: false }, select: { slug: true, category: { select: { slug: true, parent: { select: { slug: true } } } } } }),
    db.vehicle.findMany({ select: { slug: true } }),
  ]);
  return {
    categories: new Set(categories.map((c) => c.slug)),
    products: new Set(products.map((p) => `${(p.category.parent ?? p.category).slug}/${p.slug}`)),
    vehicles: new Set(vehicles.map((v) => v.slug)),
  };
}

/** A failed load is not kept: the next request tries again. */
async function loadOrForget(): Promise<RouteIndex> {
  try {
    return await loadIndex();
  } catch (error) {
    cached = null;
    throw error;
  }
}

/** Concurrent requests share one load. */
export function getRouteIndex(now: number = Date.now()): Promise<RouteIndex> {
  if (!cached || now - cached.at > TTL_MS) cached = { at: now, index: loadOrForget() };
  return cached.index;
}

/** Country-level pages that exist as their own routes. Anything else under /ke/ must be a category. */
export const COUNTRY_PAGES: ReadonlySet<string> = new Set(["shop", "vehicles", "laptops-phones", "deals", "search"]);

/**
 * True when a path under a country is a page that exists: /ke, /ke/shop, /ke/brakes,
 * /ke/brakes/prado-150-front-brake-pads, /ke/vehicles/toyota-land-cruiser-prado-150.
 */
export function routeExists(segments: readonly string[], index: RouteIndex): boolean {
  const [first, second, ...rest] = segments;
  if (!first) return true;
  if (first === "vehicles") return second === undefined || (index.vehicles.has(second) && rest.length === 0);
  if (COUNTRY_PAGES.has(first)) return second === undefined;
  if (!index.categories.has(first)) return false;
  if (second === undefined) return true;
  return rest.length === 0 && index.products.has(`${first}/${second}`);
}
