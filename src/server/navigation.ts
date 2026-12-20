import "server-only";
import type { NavItem } from "@/components/layout/site-header";
import type { CountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { slugify } from "@/lib/catalogue-query";
import { getCategories, getVehicles } from "./catalogue/queries";

export interface Navigation {
  readonly main: readonly NavItem[];
  readonly footerShop: readonly NavItem[];
  readonly searchCategories: readonly { readonly slug: string; readonly name: string }[];
}

/** Makes linked in the footer "Shop" column (screen 1). */
const FOOTER_MAKES = 4;

/** Header, footer and search categories, from the categories the admin marks "show in nav". */
export async function getNavigation(country: CountryCode): Promise<Navigation> {
  const p = paths(country);
  const [categories, vehicles] = await Promise.all([getCategories(), getVehicles()]);
  const navCategories = categories.filter((c) => c.showInNav && c.kind === "part" && !c.parentSlug);
  const makes = [...new Set(vehicles.map((v) => v.make))].slice(0, FOOTER_MAKES);
  const offRoad = navCategories.find((c) => c.slug === "off-road-gear");
  return {
    main: [
      { label: "Home", href: p.home },
      ...navCategories.map((c) => ({ label: c.name, href: p.category(c.slug) })),
      { label: "Laptops & Phones", href: p.laptopsPhones },
      { label: "Deals", href: p.deals, tag: "HOT" },
    ],
    footerShop: [
      ...makes.map((make) => ({ label: `${make} parts`, href: `${p.shop}?make=${slugify(make)}` })),
      ...(offRoad ? [{ label: offRoad.name, href: p.category(offRoad.slug) }] : []),
    ],
    searchCategories: [
      ...navCategories.map((c) => ({ slug: c.slug, name: c.name })),
      { slug: "laptops-phones", name: "Laptops & phones" },
    ],
  };
}
