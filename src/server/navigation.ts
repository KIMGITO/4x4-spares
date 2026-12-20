import "server-only";
import type { NavItem } from "@/components/layout/site-header";
import type { CountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";

export interface Navigation {
  readonly main: readonly NavItem[];
  readonly footerShop: readonly NavItem[];
  readonly searchCategories: readonly { readonly slug: string; readonly name: string }[];
}

/**
 * Header, footer and search categories.
 * TEMPORARY (Phase 1): categories are listed here to match the designs. Phase 2 replaces
 * the body with a query on the Category table; callers do not change.
 */
export async function getNavigation(country: CountryCode): Promise<Navigation> {
  const p = paths(country);
  const categories = [
    { slug: "brakes", name: "Brakes" },
    { slug: "suspension", name: "Suspension" },
    { slug: "engine-parts", name: "Engine parts" },
    { slug: "filters", name: "Filters" },
    { slug: "electrical", name: "Electrical" },
    { slug: "off-road-gear", name: "Off-road gear" },
  ] as const;
  return {
    main: [
      { label: "Home", href: p.home },
      ...categories.map((c) => ({ label: c.name, href: p.category(c.slug) })),
      { label: "Laptops & Phones", href: p.laptopsPhones },
      { label: "Deals", href: p.deals, tag: "HOT" },
    ],
    footerShop: [
      { label: "Toyota parts", href: p.vehicle("toyota") },
      { label: "Nissan parts", href: p.vehicle("nissan") },
      { label: "Mitsubishi parts", href: p.vehicle("mitsubishi") },
      { label: "Isuzu parts", href: p.vehicle("isuzu") },
      { label: "Off-road gear", href: p.category("off-road-gear") },
    ],
    searchCategories: [...categories, { slug: "laptops-phones", name: "Laptops & phones" }],
  };
}
