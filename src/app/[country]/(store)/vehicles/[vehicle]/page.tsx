import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { getVehicles, type VehicleInfo } from "@/server/catalogue/queries";
import { ListingContent } from "../../_catalogue/listing-content";
import { ListingFallback } from "../../_catalogue/listing-fallback";

type Props = PageProps<"/[country]/vehicles/[vehicle]">;

async function findVehicle(slug: string): Promise<VehicleInfo | undefined> {
  return (await getVehicles()).find((v) => v.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, vehicle: slug } = await params;
  const vehicle = await findVehicle(slug);
  if (!vehicle) return {};
  return pageMetadata({
    // Vehicle pages rank for "[model] parts Kenya" (flows.md, Content, SEO).
    title: `${vehicle.make} ${vehicle.model} parts in Kenya`,
    description: `Genuine parts for the ${vehicle.make} ${vehicle.model} (${vehicle.yearFrom}–${vehicle.yearTo}): brakes, suspension, filters and more, imported from Dubai. Pay with M-Pesa or card.`,
    path: paths(toCountryCode(country)).vehicle(vehicle.slug),
  });
}

/** Vehicle page, e.g. /ke/vehicles/toyota-land-cruiser-prado-150: every part that fits (C-01). */
export default function VehiclePage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <VehicleContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function VehicleContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const { country: code, vehicle: slug } = await params;
  const vehicle = await findVehicle(slug);
  if (!vehicle) notFound();
  const country = toCountryCode(code);
  const p = paths(country);
  const query = await searchParams;
  const year = typeof query.year === "string" ? query.year : undefined;
  return (
    <ListingContent
      country={country}
      kind="part"
      scope={{ vehicleSlug: vehicle.slug }}
      searchParams={{ ...query, vehicle: vehicle.slug }}
      path={p.vehicle(vehicle.slug)}
      crumbs={[
        { label: "Home", href: p.home },
        { label: "Vehicles", href: p.vehicles },
      ]}
      name={`${vehicle.make} ${vehicle.model}`}
      title={`${vehicle.make} ${vehicle.model} parts`}
      lead={vehicle.intro ?? `Parts that fit your ${year ? `${year} ` : ""}${vehicle.model} (${vehicle.yearFrom}–${vehicle.yearTo}).`}
      showCategory
      fixedVehicle
      noun="parts"
    />
  );
}
