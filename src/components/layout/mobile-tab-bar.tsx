import type { ReactElement } from "react";
import type { Paths } from "@/lib/paths";
import { MobileTabBarLinks } from "./mobile-tab-bar-links";

/** Bottom tab bar on mobile (screen 6). Built on the server; the client part only highlights the current tab. */
export function MobileTabBar({ paths }: { readonly paths: Paths }): ReactElement {
  return (
    <MobileTabBarLinks
      tabs={[
        { label: "Home", href: paths.home, icon: "home" },
        { label: "My garage", href: paths.garage, icon: "car" },
        { label: "Search", href: paths.search, icon: "search" },
        { label: "Cart", href: paths.cart, icon: "cart" },
        { label: "Account", href: paths.account, icon: "user" },
      ]}
    />
  );
}
