import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { CategoryTiles } from "@/components/catalogue/category-tiles";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { deliverySummary, TrustRow } from "@/components/catalogue/trust-row";
import { VehicleFinder } from "@/components/catalogue/vehicle-finder";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Container, SectionHeading } from "@/components/ui/layout";
import { EMPTY_QUERY } from "@/lib/catalogue-query";
import { COUNTRIES, toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { makesPhrase, vehicleMakes } from "@/lib/vehicles";
import { buildListing } from "@/server/catalogue/filter";
import { getCatalogue, getCategories, getVehicles } from "@/server/catalogue/queries";
import { getPricingRules } from "@/server/pricing/load";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]">;

const FEATURED_PARTS = 8;
const FEATURED_PARTS_MOBILE = 4;
const FEATURED_DEVICES = 4;
const CATEGORY_TILES = 5;
/* eslint-disable-next-line ts-patterns/no-magic-numbers -- pixel size of the image file */
const HERO_IMAGE = { url: "/sample/hero-cars.webp", width: 1090, height: 372, alt: "4x4 vehicles" } as const;

/** Every live country is prerendered by the country layout, so reading the country here never blocks a real visit. */
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = toCountryCode((await params).country);
  return pageMetadata({
    title: `4x4 spare parts in ${COUNTRIES[country].name}, from Dubai`,
    description: `Parts for ${makesPhrase(vehicleMakes(await getVehicles()))}, plus laptops and phones. Shipped from Dubai, delivered across Kenya. Pay by M-Pesa or card.`,
    path: paths(country).home,
    image: HERO_IMAGE,
  });
}

/** Home (screens 1 desktop, 6 mobile). */
export default async function HomePage({ params }: Props): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const [parts, devices, categories, vehicles, rules, settings] = await Promise.all([
    getCatalogue(country, "part"),
    getCatalogue(country, "device"),
    getCategories(),
    getVehicles(),
    getPricingRules(country),
    getStoreSettings(country),
  ]);
  const featured = buildListing(parts.filter((item) => item.featured), {}, EMPTY_QUERY).items.slice(0, FEATURED_PARTS);
  const featuredDevices = buildListing(devices.filter((item) => item.featured), {}, EMPTY_QUERY).items.slice(0, FEATURED_DEVICES);
  const tiles = categories
    .filter((c) => c.kind === "part" && !c.parentSlug && c.imageUrl)
    .slice(0, CATEGORY_TILES)
    .map((c) => ({ name: c.name, href: p.category(c.slug), imageUrl: c.imageUrl ?? "" }));
  // One tile per model family, linking to its featured generation.
  const families = vehicles.filter((v) => v.featured).filter((v, index, all) => all.findIndex((w) => w.family === v.family) === index);
  const makes = [...new Set(vehicles.map((v) => v.make))];

  return (
    <>
      <OrganizationJsonLd settings={settings} url={p.home} />

      <Container className="pt-4 md:pt-5">
        <section className="overflow-hidden rounded-md bg-black-950 text-white md:relative">
          <div className="relative h-40 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[62%]">
            <Image src="/sample/hero-cars.webp" alt="Land Cruiser Prado and other 4x4s" fill priority sizes="(min-width: 768px) 800px, 100vw" className="object-cover object-right" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black-950 to-transparent md:bg-gradient-to-r" />
          </div>
          <div className="relative px-5 pb-5 md:max-w-[640px] md:px-8 md:py-8">
            <p className="hidden text-overline font-bold text-red-600 uppercase md:block">Genuine parts for 4x4s, SUVs & pickups</p>
            <h1 className="font-display text-h1 font-extrabold md:mt-3 md:text-display">
              The right part.
              <span className="block text-red-600">Any terrain.</span>
            </h1>
            <p className="mt-3 text-body text-gray-200 md:text-body-l">
              {makes.slice(0, CATEGORY_TILES).join(", ")}, imported from Dubai, delivered across {COUNTRIES[country].name}.
            </p>
            <VehicleFinder vehicles={vehicles} vehiclesPath={p.vehicles} shopPath={p.shop} requestPartPath={p.requestPart} className="mt-5 hidden md:block" />
            <VehicleFinder vehicles={vehicles} vehiclesPath={p.vehicles} shopPath={p.shop} requestPartPath={p.requestPart} compact className="mt-5 md:hidden" />
            <ul className="mt-4 hidden flex-wrap gap-x-6 gap-y-2 text-label text-gray-200 md:flex">
              {["100% genuine", "Exact-fit check", "Pay with M-Pesa or card"].map((text) => (
                <li key={text} className="flex items-center gap-1.5">
                  <Icon name="check" size={15} className="text-red-600" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Container>

      <Container className="mt-5">
        <CategoryTiles tiles={tiles} />
      </Container>

      <Container className="mt-12 hidden md:block">
        <SectionHeading title="Shop by vehicle" subtitle={`Parts for ${COUNTRIES[country].name}'s most popular 4x4s`} action={{ label: "All vehicles", href: p.vehicles }} />
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {families.map((v) => (
            <li key={v.family}>
              <Link href={p.vehicle(v.slug)} className="flex items-center justify-between rounded-sm border border-gray-200 bg-white px-4 py-3.5 text-body-s font-bold hover:border-black-900">
                {v.family}
                <Icon name="chevronRight" size={16} className="text-red-600" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="mt-10 md:mt-12">
        <SectionHeading title="Featured products" subtitle="Genuine parts in stock, prices include VAT" action={{ label: "View all", href: p.shop }} />
        <ProductGrid items={featured} paths={p} className="mt-5 hidden md:grid" />
        <ProductGrid items={featured.slice(0, FEATURED_PARTS_MOBILE)} paths={p} className="mt-4 md:hidden" />
      </Container>

      {featuredDevices.length > 0 ? (
        <Container className="mt-12 hidden md:block">
          <div className="grid gap-4 lg:grid-cols-[1fr_4fr]">
            <div className="flex flex-col rounded-md bg-black-950 p-6 text-white">
              <p className="text-overline font-bold text-red-600 uppercase">Also in store</p>
              <h2 className="mt-2 font-display text-h2 font-extrabold">Laptops & Phones</h2>
              <p className="mt-3 text-body-s text-gray-200">New and ex-UK laptops and smartphones, tested and with warranty.</p>
              <ButtonLink href={p.laptopsPhones} size="sm" className="mt-auto self-start">
                Shop laptops & phones
              </ButtonLink>
            </div>
            <ProductGrid items={featuredDevices} paths={p} />
          </div>
        </Container>
      ) : null}

      <Container className="mt-12 hidden md:block">
        <section className="grid overflow-hidden rounded-md bg-black-950 text-white md:grid-cols-2">
          <div className="relative min-h-[260px]">
            <Image src="/sample/warehouse.webp" alt="Parts warehouse shelves" fill sizes="640px" className="object-cover" />
            <p className="absolute bottom-4 left-4 rounded-sm bg-red-600 px-3 py-2 text-body-s font-bold">Imported from Dubai, stocked in Nairobi</p>
          </div>
          <div className="p-8">
            <p className="text-overline font-bold text-red-600 uppercase">How it works</p>
            <h2 className="mt-2 font-display text-h2 font-extrabold">From Dubai to your garage in 4 steps</h2>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2">
              {[
                { title: "Find your part", text: "Search by vehicle or chassis number." },
                { title: "We confirm the fit", text: "Exact part, price and delivery time." },
                { title: "Pay securely", text: "M-Pesa or card, secured by Paystack." },
                { title: "Delivered to you", text: `${deliverySummary(rules.zones)}.` },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-body-s font-extrabold">{index + 1}</span>
                  <span>
                    <span className="block text-body-s font-bold">{step.title}</span>
                    <span className="block text-label text-gray-200">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Container>

      <Container className="mt-12 hidden md:block">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-md border border-gray-200 bg-white px-6 py-5">
          <p className="text-overline font-bold text-red-600 uppercase">We stock parts for</p>
          <ul className="flex flex-wrap gap-x-10 gap-y-2">
            {makes.map((make) => (
              <li key={make} className="font-display text-h3 font-extrabold tracking-wide text-gray-700 uppercase">
                {make}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="my-10 md:my-12">
        <TrustRow zones={rules.zones} />
      </Container>
    </>
  );
}

/** Organization and LocalBusiness structured data, from Store settings (CLAUDE.md section 8). */
function OrganizationJsonLd({ settings, url }: { readonly settings: Awaited<ReturnType<typeof getStoreSettings>>; readonly url: string }): ReactElement {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": ["Organization", "AutoPartsStore"],
        name: settings.storeName,
        url: absoluteUrl(url),
        logo: absoluteUrl("/brand/logo-colour.webp"),
        email: settings.email,
        telephone: settings.phoneDisplay,
        address: { "@type": "PostalAddress", addressLocality: settings.location, addressCountry: "KE" },
        description: settings.footerBlurb,
        ...(settings.tagline ? { slogan: settings.tagline } : {}),
      }}
    />
  );
}
