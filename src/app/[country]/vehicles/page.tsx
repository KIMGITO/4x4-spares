import type { Metadata } from "next";
import Link from "next/link";
import { type ReactElement, Suspense } from "react";
import { Breadcrumbs } from "@/components/catalogue/breadcrumbs";
import { VehicleFinder } from "@/components/catalogue/vehicle-finder";
import { Icon } from "@/components/ui/icon";
import { Card, Container } from "@/components/ui/layout";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { makesPhrase, vehicleMakes } from "@/lib/vehicles";
import { getVehicles } from "@/server/catalogue/queries";

export async function generateMetadata({ params }: PageProps<"/[country]/vehicles">): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Shop 4x4 parts by vehicle",
    description: `Parts for ${makesPhrase(vehicleMakes(await getVehicles()))}. Choose your vehicle to see only the parts that fit, or search by chassis number.`,
    path: paths(toCountryCode(country)).vehicles,
  });
}

/** Shop by vehicle: the finder, then every vehicle grouped by make. */
export default function VehiclesPage({ params }: PageProps<"/[country]/vehicles">): ReactElement {
  return (
    <Suspense fallback={<Container className="min-h-[700px]" aria-busy="true" />}>
      <VehiclesContent params={params} />
    </Suspense>
  );
}

async function VehiclesContent({ params }: Pick<PageProps<"/[country]/vehicles">, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const vehicles = await getVehicles();
  const makes = [...new Set(vehicles.map((v) => v.make))];
  return (
    <Container className="pb-12">
      <Breadcrumbs crumbs={[{ label: "Home", href: p.home }, { label: "Vehicles" }]} />
      <h1 className="font-display text-h2 font-extrabold md:text-h1">Shop by vehicle</h1>
      <p className="mt-2 text-body text-gray-700">Choose your vehicle to see only parts that fit, or enter your chassis number.</p>
      <VehicleFinder
        vehicles={vehicles}
        vehiclesPath={p.vehicles}
        shopPath={p.shop}
        requestPartPath={p.requestPart}
        className="mt-5 border border-gray-200"
      />
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {makes.map((make) => (
          <Card key={make} className="p-5">
            <h2 className="font-display text-h3 font-extrabold">{make}</h2>
            <ul className="mt-3 divide-y divide-gray-200">
              {vehicles
                .filter((v) => v.make === make)
                .map((v) => (
                  <li key={v.slug} id={v.slug}>
                    <Link href={p.vehicle(v.slug)} className="flex items-center justify-between gap-3 py-2.5 text-body-s font-semibold hover:text-red-600">
                      <span>
                        {v.model} <span className="font-normal text-gray-500">({v.yearFrom}–{v.yearTo})</span>
                      </span>
                      <Icon name="chevronRight" size={16} />
                    </Link>
                  </li>
                ))}
            </ul>
          </Card>
        ))}
      </div>
    </Container>
  );
}
