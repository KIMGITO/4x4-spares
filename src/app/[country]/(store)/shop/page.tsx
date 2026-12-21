import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { makesPhrase, vehicleMakes } from "@/lib/vehicles";
import { getVehicles } from "@/server/catalogue/queries";
import { ListingContent } from "../_catalogue/listing-content";
import { ListingFallback } from "../_catalogue/listing-fallback";

export async function generateMetadata({ params }: PageProps<"/[country]/shop">): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Shop genuine 4x4 parts in Kenya",
    description: `Genuine and aftermarket parts for ${makesPhrase(vehicleMakes(await getVehicles()))}. Find parts by vehicle or chassis number; pay with M-Pesa or card.`,
    path: paths(toCountryCode(country)).shop,
  });
}

/** Shop: every part, filtered by make, vehicle, category, price and condition (screen 2; C-01, C-02). */
export default function ShopPage({ params, searchParams }: PageProps<"/[country]/shop">): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <ShopContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopContent({ params, searchParams }: Pick<PageProps<"/[country]/shop">, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  return (
    <ListingContent
      country={country}
      kind="part"
      scope={{}}
      searchParams={await searchParams}
      path={p.shop}
      crumbs={[{ label: "Home", href: p.home }]}
      name="Shop"
      title="Genuine 4x4 parts"
      lead="Choose your vehicle to see only parts that fit."
      showCategory
      noun="parts"
    />
  );
}
