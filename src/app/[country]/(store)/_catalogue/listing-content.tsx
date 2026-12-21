import type { ReactElement, ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/catalogue/breadcrumbs";
import { CatalogueListing } from "@/components/catalogue/catalogue-listing";
import { ListingBanner } from "@/components/catalogue/listing-banner";
import type { Chip } from "@/components/catalogue/listing-toolbar";
import { ClearVehicleLink, VehicleSync } from "@/components/catalogue/vehicle-sync";
import { Container } from "@/components/ui/layout";
import { type CatalogueQuery, catalogueHref, parseCatalogueQuery, type SearchParamsRecord, slugify } from "@/lib/catalogue-query";
import type { CountryCode } from "@/lib/countries";
import { paths as pathsFor } from "@/lib/paths";
import type { ListingScope } from "@/server/catalogue/filter";
import { type ListingPage, loadListing } from "@/server/catalogue/listing";
import type { VehicleInfo } from "@/server/catalogue/queries";

/** Quick chips on parts pages: "All makes" and the first makes (screen 2). */
const MAKE_CHIPS = 5;

export interface ListingContentProps {
  readonly country: CountryCode;
  readonly kind: "part" | "device";
  readonly scope: ListingScope;
  readonly searchParams: SearchParamsRecord;
  /** This page's path, without query. */
  readonly path: string;
  /** Breadcrumbs before the current page. */
  readonly crumbs: readonly Crumb[];
  /** Name of this page, e.g. "Brakes". */
  readonly name: string;
  /** H1 when no vehicle is chosen. */
  readonly title: string;
  /** Lead text under the H1 when no vehicle is chosen. */
  readonly lead?: ReactNode;
  readonly showCategory?: boolean;
  /** Vehicle pages fix the vehicle; others let the visitor pick one (and apply the saved one). */
  readonly fixedVehicle?: boolean;
  /** Replaces the dark banner (laptops & phones has its own hero). */
  readonly hideBanner?: boolean;
  /** Between the breadcrumbs and the listing, e.g. the laptops & phones hero. */
  readonly intro?: ReactNode;
  readonly noun?: string;
}

/** Shared body of every listing page. Reads the URL filters, so it renders inside a Suspense boundary. */
export async function ListingContent(props: ListingContentProps): Promise<ReactElement> {
  const { country, kind, scope, path, crumbs, name, showCategory, fixedVehicle, hideBanner, noun, intro } = props;
  const p = pathsFor(country);
  const page = await loadListing(country, kind, scope, parseCatalogueQuery(props.searchParams));
  const { vehicle, query } = page;
  return (
    <Container className="pb-12">
      <Breadcrumbs crumbs={[...crumbs, { label: name }]} />
      {intro}
      {kind === "part" ? (
        <VehicleSync current={vehicle ? { slug: vehicle.slug, make: vehicle.make, model: vehicle.model, year: query.year } : undefined} applySaved={!fixedVehicle && !scope.dealsOnly && !query.q} />
      ) : null}
      <CatalogueListing
        kind={kind}
        path={path}
        page={page}
        paths={p}
        chips={kind === "device" ? deviceChips(path, query) : fixedVehicle ? undefined : makeChips(path, page)}
        showCategory={showCategory}
        showVehicle={!fixedVehicle}
        noun={noun}
        banner={hideBanner ? null : <Banner {...props} vehicle={vehicle} query={query} path={path} />}
      />
    </Container>
  );
}

function Banner({ title, lead, vehicle, query, path, fixedVehicle, name }: ListingContentProps & { readonly vehicle?: VehicleInfo; readonly query: CatalogueQuery }): ReactElement {
  if (!vehicle || fixedVehicle) return <ListingBanner title={title}>{lead}</ListingBanner>;
  const label = query.year ? `${query.year} ${vehicle.model}` : vehicle.model;
  return (
    <ListingBanner title={`${name} for ${vehicle.make} ${vehicle.model}`}>
      Showing parts that fit your {label},{" "}
      <ClearVehicleLink href={catalogueHref(path, { ...query, vehicle: undefined, year: undefined })} className="font-bold text-red-600 hover:text-red-700">
        Change vehicle
      </ClearVehicleLink>
    </ListingBanner>
  );
}

/**
 * Make chips. A selected vehicle counts as its make; picking another make (or all makes) drops the
 * vehicle and forgets the saved one, so it never hides other makes' parts (D-80).
 */
function makeChips(path: string, page: ListingPage): readonly Chip[] {
  const { query, options, vehicle } = page;
  const makes = query.make.length > 0 ? query.make : vehicle ? [slugify(vehicle.make)] : [];
  const noVehicle = { vehicle: undefined, year: undefined };
  return [
    { label: "All makes", href: catalogueHref(path, query, { make: [], ...noVehicle }), active: makes.length === 0, clearsVehicle: Boolean(vehicle) },
    ...options.makes.slice(0, MAKE_CHIPS).map((make) => {
      const other = vehicle !== undefined && slugify(make) !== slugify(vehicle.make);
      return {
        label: make,
        href: catalogueHref(path, query, { make: [slugify(make)], ...(other ? noVehicle : {}) }),
        active: makes.length === 1 && makes[0] === slugify(make),
        clearsVehicle: other,
      };
    }),
  ];
}

function deviceChips(path: string, query: CatalogueQuery): readonly Chip[] {
  const none = query.type.length === 0 && query.condition.length === 0;
  const only = (values: readonly string[], value: string): boolean => values.length === 1 && values[0] === value;
  return [
    { label: "All", href: catalogueHref(path, query, { type: [], condition: [] }), active: none },
    { label: "Laptops", href: catalogueHref(path, query, { type: ["laptop"], condition: [] }), active: only(query.type, "laptop") && query.condition.length === 0 },
    { label: "Phones", href: catalogueHref(path, query, { type: ["phone"], condition: [] }), active: only(query.type, "phone") && query.condition.length === 0 },
    { label: "Ex-UK deals", href: catalogueHref(path, query, { type: [], condition: ["ex_uk"] }), active: only(query.condition, "ex_uk") && query.type.length === 0 },
  ];
}
