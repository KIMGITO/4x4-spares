import { NextResponse } from "next/server";
import { type AccountSummary, firstName, SIGNED_OUT } from "@/lib/account-summary";
import { getCustomer } from "@/server/auth/customer";
import { getGarage, getWishlistIds } from "@/server/account/queries";

/**
 * The signed-in visitor's name, wishlist and garage. Store pages stay static and cached; the header
 * and the hearts ask for this after the page loads. Never cached: it is per person.
 */
export async function GET(): Promise<NextResponse<AccountSummary>> {
  const noStore = { headers: { "Cache-Control": "private, no-store" } };
  const customer = await getCustomer();
  if (!customer) return NextResponse.json(SIGNED_OUT, noStore);
  const [wishlist, garage] = await Promise.all([getWishlistIds(customer.id), getGarage(customer.id)]);
  return NextResponse.json(
    { signedIn: true, firstName: firstName(customer.name), wishlist, garage: garage.map((entry) => ({ slug: entry.vehicle.slug, year: entry.year })) },
    noStore,
  );
}
