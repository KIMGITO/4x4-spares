import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { Container, SectionHeading } from "@/components/ui/layout";
import { parseCatalogueQuery } from "@/lib/catalogue-query";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { buildListing } from "@/server/catalogue/filter";
import { getCatalogue, getCategories } from "@/server/catalogue/queries";
import { ListingContent } from "../_catalogue/listing-content";
import { ListingFallback } from "../_catalogue/listing-fallback";

type Props = PageProps<"/[country]/search">;

/** The header's "Laptops & phones" search category. */
const DEVICES_CATEGORY = "laptops-phones";
const OTHER_KIND_PREVIEW = 4;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  // Result pages change with every query: kept out of search engines, links still followed.
  return pageMetadata({ title: "Search", description: "Search parts by name, part number or vehicle, and laptops or phones by model.", path: paths(toCountryCode(country)).search, noindex: true });
}

/** Search (flows.md Find a part step 1; test C-02): part name, part number, vehicle, laptop or phone model. */
export default function SearchPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <SearchContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const raw = await searchParams;
  const query = parseCatalogueQuery(raw);
  const categoryParam = typeof raw.category === "string" ? raw.category : "";
  const [parts, devices, categories] = await Promise.all([getCatalogue(country, "part"), getCatalogue(country, "device"), getCategories()]);
  const partCategory = categories.find((c) => c.slug === categoryParam && c.kind === "part");

  const partHits = buildListing(parts, { categorySlug: partCategory?.slug }, query).total;
  // "category" from the header picks parts vs devices; for devices it is not a filter.
  const deviceListing = buildListing(devices, {}, { ...query, category: [] });
  const kind = categoryParam === DEVICES_CATEGORY || (partHits === 0 && deviceListing.total > 0) ? "device" : "part";
  const showDevicePreview = kind === "part" && !partCategory && query.q !== undefined && deviceListing.total > 0;
  const title = query.q ? `Results for “${query.q}”` : "Search";

  return (
    <>
      <ListingContent
        country={country}
        kind={kind}
        scope={{ categorySlug: kind === "part" ? partCategory?.slug : undefined }}
        searchParams={kind === "device" ? { ...raw, category: undefined } : raw}
        path={p.search}
        crumbs={[{ label: "Home", href: p.home }]}
        name="Search"
        title={title}
        lead={query.q ? undefined : "Type a part name, part number, vehicle, laptop or phone model in the search bar."}
        showCategory
        noun={kind === "part" ? "parts" : "products"}
      />
      {showDevicePreview ? (
        <Container className="flex flex-col gap-5 pb-12">
          <SectionHeading
            title="Laptops & phones"
            subtitle={`${deviceListing.total} matching ${deviceListing.total === 1 ? "item" : "items"}`}
            action={{ label: "See all", href: `${p.search}?q=${encodeURIComponent(query.q ?? "")}&category=${DEVICES_CATEGORY}` }}
          />
          <ProductGrid items={deviceListing.items.slice(0, OTHER_KIND_PREVIEW)} paths={p} />
        </Container>
      ) : null}
    </>
  );
}
