import "server-only";
import type { FilterOptions } from "@/components/catalogue/filter-panel";
import { type CatalogueQuery, makesExcludeVehicle } from "@/lib/catalogue-query";
import type { CountryCode } from "@/lib/countries";
import { findVehicleByChassis, vehicleMakes } from "@/lib/vehicles";
import { buildListing, type Listing, type ListingScope } from "./filter";
import { getCatalogue, getCategories, getVehicles, type VehicleInfo } from "./queries";

export interface ListingPage {
  readonly listing: Listing;
  readonly options: FilterOptions;
  /** The query actually applied: a chassis number is turned into its vehicle; a vehicle of another make than the make filter is dropped. */
  readonly query: CatalogueQuery;
  /** The filtered vehicle, for the banner ("Brakes for Land Cruiser Prado 150"). */
  readonly vehicle?: VehicleInfo;
}

/** Everything a listing page needs: results, counts and the filter options. */
export async function loadListing(country: CountryCode, kind: "part" | "device", scope: ListingScope, requested: CatalogueQuery): Promise<ListingPage> {
  const [items, categories, vehicles] = await Promise.all([getCatalogue(country, kind), getCategories(), getVehicles()]);
  const byChassis = requested.chassis && !requested.vehicle ? findVehicleByChassis(vehicles, requested.chassis) : undefined;
  const resolved: CatalogueQuery = byChassis ? { ...requested, vehicle: byChassis.slug, chassis: undefined } : requested;
  const chosen = vehicles.find((v) => v.slug === resolved.vehicle);
  const query: CatalogueQuery = chosen && makesExcludeVehicle(resolved.make, chosen.make) ? { ...resolved, vehicle: undefined, year: undefined } : resolved;
  const vehicleSlug = scope.vehicleSlug ?? query.vehicle;
  return {
    listing: buildListing(items, scope, query),
    query,
    vehicle: vehicles.find((v) => v.slug === vehicleSlug),
    options: {
      makes: vehicleMakes(vehicles),
      categories: categories.filter((c) => c.kind === "part" && !c.parentSlug).map((c) => ({ slug: c.slug, name: c.name })),
      vehicles: vehicles.map((v) => ({ slug: v.slug, make: v.make, model: v.model, yearFrom: v.yearFrom, yearTo: v.yearTo, chassisCodes: v.chassisCodes })),
      brands: [...new Set(items.map((item) => item.brand))].sort((a, b) => a.localeCompare(b)),
    },
  };
}
