import type { Metadata } from "next";
import Image from "next/image";
import { type ReactElement, Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { FeatureTile } from "@/components/ui/layout";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { getCatalogue } from "@/server/catalogue/queries";
import { deliverySummary } from "@/server/pricing/delivery-summary";
import { getPricingRules } from "@/server/pricing/load";
import { ListingContent } from "../_catalogue/listing-content";
import { ListingFallback } from "../_catalogue/listing-fallback";

type Props = PageProps<"/[country]/laptops-phones">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Laptops and phones in Kenya, new and ex-UK",
    description: "New and ex-UK laptops and phones from Dubai, tested, graded and covered by warranty. Filter by brand, RAM and storage; pay with M-Pesa or card.",
    path: paths(toCountryCode(country)).laptopsPhones,
  });
}

/** Laptops & phones (screen 7; C-03): type, brand, condition, RAM, storage and price filters. */
export default function LaptopsPhonesPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <DevicesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DevicesContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const [devices, rules] = await Promise.all([getCatalogue(country, "device"), getPricingRules(country)]);
  const warranties = devices.map((d) => d.warrantyMonths).filter((m): m is number => m !== null);
  const warranty = warranties.length === 0 ? null : rangeText(Math.min(...warranties), Math.max(...warranties));
  return (
    <ListingContent
      country={country}
      kind="device"
      scope={{}}
      searchParams={await searchParams}
      path={p.laptopsPhones}
      crumbs={[{ label: "Home", href: p.home }]}
      name="Laptops & Phones"
      title="Laptops & Phones"
      hideBanner
      intro={
        <>
          <section className="relative overflow-hidden rounded-md bg-black-950 px-6 py-8 text-white md:px-10 md:py-10">
            <div className="relative z-10 max-w-xl">
              <p className="text-overline font-bold text-red-600 uppercase">Laptops & phones</p>
              <h1 className="mt-2 font-display text-h1 font-extrabold md:text-display">
                Work-ready laptops.
                <span className="block text-red-600">Phones that last.</span>
              </h1>
              <p className="mt-3 text-body-l text-gray-200">New and ex-UK devices from Dubai, tested, graded and covered by warranty.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href={`${p.laptopsPhones}?type=laptop`}>Shop laptops</ButtonLink>
                <ButtonLink href={`${p.laptopsPhones}?type=phone`} variant="outline">
                  Shop phones
                </ButtonLink>
              </div>
            </div>
            <div aria-hidden className="absolute right-8 bottom-0 hidden h-full w-[340px] md:block">
              <Image src="/sample/laptop-red.svg" alt="" width={320} height={240} className="absolute right-12 bottom-6" />
              <Image src="/sample/phone-red.svg" alt="" width={160} height={120} className="absolute -right-6 bottom-6" />
            </div>
          </section>
          <ul className="my-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            <li>
              <FeatureTile icon="shieldCheck" title="Warranty included" className="h-full">
                {warranty ? `${warranty} on every device` : "On every device"}
              </FeatureTile>
            </li>
            <li>
              <FeatureTile icon="check" title="Tested & graded" className="h-full">
                Every ex-UK unit is checked before sale
              </FeatureTile>
            </li>
            <li>
              <FeatureTile icon="card" title="Pay your way" className="h-full">
                M-Pesa or card via Paystack
              </FeatureTile>
            </li>
            <li>
              <FeatureTile icon="truck" title="Fast delivery" className="h-full">
                {deliverySummary(rules.zones)}
              </FeatureTile>
            </li>
          </ul>
        </>
      }
    />
  );
}

/** "6 months" or "6–12 months". */
function rangeText(min: number, max: number): string {
  return min === max ? `${min} months` : `${min}–${max} months`;
}
