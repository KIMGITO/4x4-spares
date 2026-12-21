import type { MetadataRoute } from "next";
import { COUNTRY_CODES } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { absoluteUrl } from "@/lib/site-url";
import { productHref } from "@/server/catalogue/card";
import { getCatalogue, getCategories, getVehicles } from "@/server/catalogue/queries";

/**
 * XML sitemap, updated from the catalogue (flows.md, Technical checklist). Search, cart, checkout,
 * account and admin are deliberately left out (CLAUDE.md section 8).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, vehicles] = await Promise.all([getCategories(), getVehicles()]);
  const perCountry = await Promise.all(
    COUNTRY_CODES.map(async (country) => {
      const p = paths(country);
      const [parts, devices] = await Promise.all([getCatalogue(country, "part"), getCatalogue(country, "device")]);
      const pages = [p.home, p.shop, p.vehicles, p.laptopsPhones, p.deals, p.requestPart];
      return [
        ...pages.map((path) => ({ url: absoluteUrl(path) })),
        ...categories.map((category) => ({ url: absoluteUrl(p.category(category.slug)) })),
        ...vehicles.map((vehicle) => ({ url: absoluteUrl(p.vehicle(vehicle.slug)) })),
        ...[...parts, ...devices].map((item) => ({ url: absoluteUrl(productHref(item, p)), lastModified: new Date(item.createdAtMs) })),
      ];
    }),
  );
  return perCountry.flat();
}
