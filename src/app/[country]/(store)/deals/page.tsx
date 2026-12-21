import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { Breadcrumbs } from "@/components/catalogue/breadcrumbs";
import { ListingBanner } from "@/components/catalogue/listing-banner";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { Container, SectionHeading } from "@/components/ui/layout";
import { EMPTY_QUERY } from "@/lib/catalogue-query";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { buildListing } from "@/server/catalogue/filter";
import { getCatalogue } from "@/server/catalogue/queries";
import { ListingFallback } from "../_catalogue/listing-fallback";

type Props = PageProps<"/[country]/deals">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Deals on 4x4 parts, laptops and phones",
    description: "Genuine 4x4 parts, laptops and phones below their usual price. Pay with M-Pesa or card; delivered across Kenya.",
    path: paths(toCountryCode(country)).deals,
  });
}

/** Deals: every item with a compare-at price above its price. */
export default function DealsPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <DealsContent params={params} />
    </Suspense>
  );
}

async function DealsContent({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const [parts, devices] = await Promise.all([getCatalogue(country, "part"), getCatalogue(country, "device")]);
  const sections = [
    { title: "4x4 parts", items: buildListing(parts, { dealsOnly: true }, EMPTY_QUERY).items },
    { title: "Laptops & phones", items: buildListing(devices, { dealsOnly: true }, EMPTY_QUERY).items },
  ].filter((section) => section.items.length > 0);
  return (
    <Container className="flex flex-col gap-8 pb-12">
      <div>
        <Breadcrumbs crumbs={[{ label: "Home", href: p.home }, { label: "Deals" }]} />
        <ListingBanner title="Deals">Items below their usual price while stock lasts.</ListingBanner>
      </div>
      {sections.length === 0 ? <p className="text-body text-gray-700">No deals right now. Check back soon.</p> : null}
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-5">
          <SectionHeading title={section.title} />
          <ProductGrid items={section.items} paths={p} />
        </section>
      ))}
    </Container>
  );
}
