/**
 * Which catalogue URLs exist, for the proxy's 404 check (decisions D-34, D-42).
 * The proxy runs before rendering, so it can still answer 404; a page cannot once streaming starts.
 * The data comes from /api/catalogue/routes (cached); the proxy itself never opens a database
 * connection, because Prisma cannot load inside the proxy on Cloudflare Workers.
 */

/** What /api/catalogue/routes returns. */
export interface RouteIndexData {
  readonly categories: readonly string[];
  /** "brakes/prado-150-front-brake-pads": top-level category slug and product slug. */
  readonly products: readonly string[];
  readonly vehicles: readonly string[];
}

export interface RouteIndex {
  readonly categories: ReadonlySet<string>;
  readonly products: ReadonlySet<string>;
  readonly vehicles: ReadonlySet<string>;
}

export function toRouteIndex(data: RouteIndexData): RouteIndex {
  return { categories: new Set(data.categories), products: new Set(data.products), vehicles: new Set(data.vehicles) };
}

/** Country-level pages that exist as their own routes. Anything else under /ke/ must be a category. */
export const COUNTRY_PAGES: ReadonlySet<string> = new Set(["shop", "vehicles", "laptops-phones", "deals", "search", "cart", "request-a-part"]);

/** Country-level sections with their own fixed sub-pages: /ke/sign-in/verify, /ke/account/garage (Phase 3). */
export const SECTION_PAGES: Readonly<Record<string, ReadonlySet<string>>> = {
  "sign-in": new Set(["phone", "verify", "forgot", "reset"]),
  account: new Set(["garage", "wishlist", "addresses", "security", "privacy"]),
  checkout: new Set(["delivery"]),
};

/** Sections whose last part is an order id or a link token; the page itself answers for unknown ones (Phase 4). */
const ID_PAGES: ReadonlySet<string> = new Set(["checkout/payment", "checkout/confirmed", "account/orders", "quote", "track"]);

/**
 * True when a path under a country is a page that exists: /ke, /ke/shop, /ke/brakes,
 * /ke/brakes/prado-150-front-brake-pads, /ke/vehicles/toyota-land-cruiser-prado-150.
 */
export function routeExists(segments: readonly string[], index: RouteIndex): boolean {
  const [first, second, ...rest] = segments;
  if (!first) return true;
  if (first === "vehicles") return second === undefined || (index.vehicles.has(second) && rest.length === 0);
  if (COUNTRY_PAGES.has(first)) return second === undefined;
  if (ID_PAGES.has(segments.slice(0, -1).join("/"))) return true;
  const section = SECTION_PAGES[first];
  if (first === "checkout" && second === undefined) return false;
  if (section) return second === undefined || (section.has(second) && rest.length === 0);
  if (!index.categories.has(first)) return false;
  if (second === undefined) return true;
  return rest.length === 0 && index.products.has(`${first}/${second}`);
}

/** Path of the endpoint that serves RouteIndexData. */
export const ROUTE_INDEX_PATH = "/api/catalogue/routes";
