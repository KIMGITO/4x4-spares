import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { COUNTRIES, COUNTRY_CODES, isCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { getNavigation } from "@/server/navigation";
import { getStoreSettings } from "@/server/store-settings";
import { StoreHydration } from "@/stores/store-hydration";

/**
 * The header and footer depend on the country, so this layout reads params before rendering.
 * Every valid country is prerendered (below) and anything else is a 404, so blocking here
 * costs nothing on real navigations. Pages below set their own instant validation.
 */
export const instant = false;

/** Every live country is prerendered: /ke today; /ug and /tz once added to COUNTRIES. */
export function generateStaticParams(): { country: string }[] {
  return COUNTRY_CODES.map((country) => ({ country }));
}

export default async function CountryLayout({ children, params }: LayoutProps<"/[country]">): Promise<ReactElement> {
  const { country: code } = await params;
  if (!isCountryCode(code)) notFound();
  const country = COUNTRIES[code];
  const p = paths(code);
  const [settings, navigation] = await Promise.all([getStoreSettings(code), getNavigation(code)]);
  return (
    // Bottom padding on mobile keeps the footer clear of the fixed tab bar.
    <div className="pb-16 md:pb-0">
      <SiteHeader settings={settings} country={country} paths={p} nav={navigation.main} searchCategories={navigation.searchCategories} />
      <main>{children}</main>
      <SiteFooter settings={settings} paths={p} shopLinks={navigation.footerShop} year={await currentYear()} />
      <MobileTabBar paths={p} />
      <StoreHydration />
    </div>
  );
}

/** Cached so the footer year does not make the page dynamic; refreshed daily. */
async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
