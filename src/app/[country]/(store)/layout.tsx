import type { ReactElement } from "react";
import { AccountProvider } from "@/components/account/account-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { COUNTRIES, toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { currentYear } from "@/server/current-year";
import { getNavigation } from "@/server/navigation";
import { getStoreSettings } from "@/server/store-settings";

/** The header and footer depend on the country, so this layout reads params before rendering (see ../layout.tsx). */
export const instant = false;

/** Store pages: header and footer around every page except sign-in. No mobile tab bar (D-79). */
export default async function StoreLayout({ children, params }: LayoutProps<"/[country]">): Promise<ReactElement> {
  const code = toCountryCode((await params).country);
  const country = COUNTRIES[code];
  const p = paths(code);
  const [settings, navigation] = await Promise.all([getStoreSettings(code), getNavigation(code)]);
  return (
    <AccountProvider signInPath={p.signIn}>
      <SiteHeader settings={settings} country={country} paths={p} nav={navigation.main} searchCategories={navigation.searchCategories} />
      <main>{children}</main>
      <SiteFooter settings={settings} paths={p} shopLinks={navigation.footerShop} year={await currentYear()} />
    </AccountProvider>
  );
}

