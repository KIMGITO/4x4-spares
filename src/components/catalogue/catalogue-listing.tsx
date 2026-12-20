import type { ReactElement, ReactNode } from "react";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/layout";
import { type CatalogueQuery, catalogueHref, PAGE_SIZE } from "@/lib/catalogue-query";
import type { Paths } from "@/lib/paths";
import type { ListingPage } from "@/server/catalogue/listing";
import { FilterPanel } from "./filter-panel";
import { type Chip, FilterChips, SortForm } from "./listing-toolbar";
import { Pagination } from "./pagination";
import { ProductGrid } from "./product-grid";
import { ClearVehicleLink } from "./vehicle-sync";

interface CatalogueListingProps {
  readonly kind: "part" | "device";
  /** This page's path, without query. */
  readonly path: string;
  readonly page: ListingPage;
  readonly paths: Paths;
  readonly chips?: readonly Chip[];
  /** Above the toolbar: the dark banner on shop, category and vehicle pages. */
  readonly banner?: ReactNode;
  readonly showCategory?: boolean;
  readonly showVehicle?: boolean;
  /** "parts" or "products" in "Showing 1–12 of 40 parts". */
  readonly noun?: string;
}

/** Filters, chips, sort, product grid and pages: shared by shop, category, vehicle, deals, search and laptops & phones. */
export function CatalogueListing({ kind, path, page, paths, chips, banner, showCategory, showVehicle, noun = "products" }: CatalogueListingProps): ReactElement {
  const { listing, query, options } = page;
  const first = listing.total === 0 ? 0 : (listing.page - 1) * PAGE_SIZE + 1;
  const last = Math.min(listing.page * PAGE_SIZE, listing.total);
  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
      <div className="order-2 lg:order-1">
        <FilterPanel
          kind={kind}
          action={path}
          query={query}
          facets={listing.facets}
          options={options}
          showCategory={showCategory}
          showVehicle={showVehicle}
          requestPartPath={paths.requestPart}
        />
      </div>
      <div className="order-1 flex min-w-0 flex-col gap-5 lg:order-2">
        {banner}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {chips ? <FilterChips chips={chips} /> : <span />}
          <SortForm action={path} query={query} />
        </div>
        {listing.total === 0 ? (
          <EmptyResults path={path} query={query} paths={paths} kind={kind} />
        ) : (
          <>
            <ProductGrid items={listing.items} paths={paths} priorityCount={4} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-body-s text-gray-500" aria-live="polite">
                Showing {first}–{last} of {listing.total} {noun}
              </p>
              <Pagination page={listing.page} pageCount={listing.pageCount} hrefFor={(n) => catalogueHref(path, query, { page: n })} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyResults({ path, query, paths, kind }: { readonly path: string; readonly query: CatalogueQuery; readonly paths: Paths; readonly kind: "part" | "device" }): ReactElement {
  return (
    <Card className="flex flex-col items-start gap-3 p-6">
      <h2 className="font-display text-h3 font-extrabold">Nothing matches these filters</h2>
      <p className="text-body-s text-gray-700">
        {kind === "part"
          ? "Try fewer filters, or send us your chassis number and we will source the part."
          : "Try fewer filters, or ask us for the model you want."}
      </p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={paths.requestPart} size="sm">
          Request a part
        </ButtonLink>
        <ClearVehicleLink href={query.q ? `${path}?q=${encodeURIComponent(query.q)}` : path} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Clear filters
        </ClearVehicleLink>
      </div>
    </Card>
  );
}
