import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { isCountryCode } from "@/lib/countries";
import { ADMIN_PATHS } from "@/lib/paths";
import { ROUTE_INDEX_PATH, type RouteIndex, type RouteIndexData, routeExists, toRouteIndex } from "@/lib/route-index";

/** Top-level routes that are not countries. Everything else must start with a live country code. */
const TOP_LEVEL_ROUTES: ReadonlySet<string> = new Set(["admin", "api", "styleguide", "robots.txt", "sitemap.xml"]);

/** Static route whose page calls notFound() at build time, so a rewrite to it answers with a real 404 status. */
export const NOT_FOUND_ROUTE = "/not-found-page";

/**
 * Runs before rendering, so it can still set the status code.
 * 1. Admin (optimistic): no session cookie means an immediate redirect to staff sign-in. The real check
 *    (valid session, staff role, 2FA) is requireStaff() on the server for every admin page and action.
 * 2. Unknown country (e.g. /zz): a true 404. A check inside the page would run after the static shell
 *    has started streaming with status 200 (Next.js docs, loading.js "Status codes").
 * 3. Unknown category, product or vehicle (e.g. /ke/nope): a true 404, checked against the
 *    catalogue's route index, fetched from /api/catalogue/routes (src/lib/route-index.ts).
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const segment = pathname.split("/")[1] ?? "";

  if (segment === "admin") {
    const isSignIn = pathname === ADMIN_PATHS.signIn;
    if (!isSignIn && !getSessionCookie(request)) return NextResponse.redirect(new URL(ADMIN_PATHS.signIn, request.url));
    return NextResponse.next();
  }

  if (segment && !TOP_LEVEL_ROUTES.has(segment) && !isCountryCode(segment)) {
    return NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url));
  }
  // 3. Unknown category, product or vehicle under a country (D-42).
  if (isCountryCode(segment) && !(await catalogueRouteExists(pathname.split("/").slice(2).filter(Boolean), request.nextUrl.origin))) {
    return NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Every page path; skips Next.js internals and files with an extension (images, fonts, icons).
  matcher: ["/((?!_next/|not-found-page|.*\\..*).*)"],
};

/** The route index is kept for a minute per server instance: a new product can 404 for up to a minute. */
const ROUTE_INDEX_TTL_MS = 60_000;
let routeIndexCache: { readonly at: number; readonly index: RouteIndex } | null = null;

/** Keeps the data itself, not a pending request: Workers do not allow sharing a request's promise with another. */
async function loadRouteIndex(origin: string): Promise<RouteIndex> {
  const now = Date.now();
  if (routeIndexCache && now - routeIndexCache.at < ROUTE_INDEX_TTL_MS) return routeIndexCache.index;
  const response = await fetch(new URL(ROUTE_INDEX_PATH, origin));
  if (!response.ok) throw new Error(`Route index answered ${response.status}`);
  const index = toRouteIndex((await response.json()) as RouteIndexData); // our own endpoint, same deploy
  routeIndexCache = { at: now, index };
  return index;
}

/** If the catalogue cannot be read, let the request through: the page itself still shows not-found (with noindex). */
async function catalogueRouteExists(segments: readonly string[], origin: string): Promise<boolean> {
  try {
    return routeExists(segments, await loadRouteIndex(origin));
  } catch {
    return true;
  }
}
