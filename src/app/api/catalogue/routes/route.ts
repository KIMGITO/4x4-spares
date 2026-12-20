import { getRouteIndexData } from "@/server/catalogue/queries";

/** Category, product and vehicle slugs for the proxy's 404 check (D-42). Public data only: the same URLs are in the sitemap. */
export async function GET(): Promise<Response> {
  return Response.json(await getRouteIndexData());
}
