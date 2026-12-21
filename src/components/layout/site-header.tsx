import Link from "next/link";
import type { ReactElement } from "react";
import { Logo } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { Container } from "@/components/ui/layout";
import { Badge } from "@/components/ui/tag";
import type { Country } from "@/lib/countries";
import type { Paths } from "@/lib/paths";
import { type StoreSettings, whatsappHref } from "@/lib/store-settings";
import { HeaderAction } from "./header-action";
import { HeaderCart } from "./header-cart";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

export interface NavItem {
  readonly label: string;
  readonly href: string;
  /** Small red tag after the label, e.g. "HOT" on Deals. */
  readonly tag?: string;
}

/** What the header shows for the visitor; filled from the session once accounts exist (Phase 3). The cart comes from the cart store. */
export interface HeaderVisitor {
  readonly signedInName?: string;
  readonly wishlistCount: number;
}

export const GUEST_VISITOR: HeaderVisitor = { wishlistCount: 0 };

interface SiteHeaderProps {
  readonly settings: StoreSettings;
  readonly country: Country;
  readonly paths: Paths;
  readonly nav: readonly NavItem[];
  /** Options for the search category filter. */
  readonly searchCategories: readonly {
    readonly slug: string;
    readonly name: string;
  }[];
  readonly visitor?: HeaderVisitor;
}

/** Top bar, logo + search + account/wishlist/cart, and the black category nav (screens 1, 6). */
export function SiteHeader({ settings, country, paths, nav, searchCategories, visitor = GUEST_VISITOR }: SiteHeaderProps): ReactElement {
  return (
    <header>
      <TopBar settings={settings} country={country} paths={paths} />
      <div className="bg-white">
        <Container className="flex h-[72px] items-center gap-4 md:h-[92px] md:gap-8">
          <MobileMenu links={mobileMenuLinks(nav, paths)} storeName={settings.storeName} />
          <Logo storeName={settings.storeName} href={paths.home} priority height={44} className="mx-auto md:hidden" />
          <Logo storeName={settings.storeName} href={paths.home} priority className="hidden md:inline-flex" />
          <SearchForm action={paths.search} categories={searchCategories} className="hidden flex-1 md:flex" />
          <HeaderActions paths={paths} visitor={visitor} />
        </Container>
        <Container className="pb-3 md:hidden">
          <SearchForm action={paths.search} categories={searchCategories} compact />
        </Container>
      </div>
      <MainNav nav={nav} paths={paths} />
    </header>
  );
}

/** Mobile menu: the category nav plus the help links that sit in the desktop top bar. */
function mobileMenuLinks(nav: readonly NavItem[], paths: Paths): readonly NavItem[] {
  return [
    { label: "Shop by vehicle", href: paths.vehicles },
    ...nav,
    { label: "Request a part", href: paths.requestPart },
    { label: "Track order", href: paths.track },
    { label: "Help centre", href: paths.faqs },
  ];
}

/** Black strip: the store tagline (a Store setting, D-59, D-67), and help links on desktop. Empty tagline leaves the mobile strip out. */
function TopBar({ settings, country, paths }: Pick<SiteHeaderProps, "settings" | "country" | "paths">): ReactElement {
  return (
    <div className="bg-black-950 text-label text-gray-200">
      <Container className="hidden h-[38px] items-center justify-between gap-6 md:flex">
        <p className="font-semibold text-white">{settings.tagline}</p>
        <nav aria-label="Help" className="flex items-center gap-6">
          <Link href={paths.track} className="hover:text-white">
            Track order
          </Link>
          <Link href={paths.faqs} className="hover:text-white">
            Help centre
          </Link>
          <a href={whatsappHref(settings)} className="flex items-center gap-1.5 hover:text-white">
            <Icon name="whatsapp" size={15} className="text-green-500" />
            {settings.phoneDisplay}
          </a>
          <span className="flex items-center gap-1.5">
            <Icon name="globe" size={15} />
            {country.code.toUpperCase()}, {country.currency}
          </span>
        </nav>
      </Container>
      {settings.tagline ? <p className="flex h-[30px] items-center justify-center px-4 font-semibold text-white md:hidden">{settings.tagline}</p> : null}
    </div>
  );
}

function HeaderActions({ paths, visitor }: { readonly paths: Paths; readonly visitor: HeaderVisitor }): ReactElement {
  return (
    <nav aria-label="Your account" className="flex items-center gap-4 md:gap-7">
      <HeaderAction
        href={visitor.signedInName ? paths.account : paths.signIn}
        icon="user"
        caption="Account"
        value={visitor.signedInName ?? "Sign in"}
      />
      <HeaderAction href={paths.wishlist} icon="heart" caption="Wishlist" value={String(visitor.wishlistCount)} className="hidden md:flex" />
      <HeaderCart href={paths.cart} />
    </nav>
  );
}

function MainNav({ nav, paths }: { readonly nav: readonly NavItem[]; readonly paths: Paths }): ReactElement {
  return (
    <nav aria-label="Categories" className="hidden bg-black-900 text-white md:block">
      <Container className="flex h-[46px] items-stretch gap-1">
        <Link href={paths.vehicles} className="flex items-center gap-2.5 bg-red-600 px-6 text-body-s font-bold hover:bg-red-700">
          <Icon name="menu" size={18} />
          Shop by vehicle
        </Link>
        <ul className="flex items-stretch">
          {nav.map((item) => (
            <li key={item.href} className="flex">
              <Link href={item.href} className="flex items-center gap-1.5 px-3.5 text-body-s font-semibold hover:text-red-600">
                {item.label}
                {item.tag ? (
                  <Badge tone="red" className="px-1.5 py-0.5">
                    {item.tag}
                  </Badge>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}
