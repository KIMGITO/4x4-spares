import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { isCountryCode } from "@/lib/countries";
import { ADMIN_PATHS } from "@/lib/paths";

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
 */
export function proxy(request: NextRequest): NextResponse {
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
  return NextResponse.next();
}

export const config = {
  // Every page path; skips Next.js internals and files with an extension (images, fonts, icons).
  matcher: ["/((?!_next/|not-found-page|.*\\..*).*)"],
};
