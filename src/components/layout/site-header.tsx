import Link from "next/link";
import type { ReactElement } from "react";
import { Logo } from "@/components/ui/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import { Container } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/tag";
import type { Country } from "@/lib/countries";
import { formatMoney } from "@/lib/money";
import type { Paths } from "@/lib/paths";
import { type StoreSettings, whatsappHref } from "@/lib/store-settings";
import { MobileMenu } from "./mobile-menu";

export interface NavItem {
  readonly label: string;
  readonly href: string;
  /** Small red tag after the label, e.g. "HOT" on Deals. */
  readonly tag?: string;
}

/** What the header shows for the visitor; filled from the session and cart once they exist. */
export interface HeaderVisitor {
  readonly signedInName?: string;
  readonly wishlistCount: number;
  readonly cartCount: number;
  readonly cartTotalMinor: number;
}

export const GUEST_VISITOR: HeaderVisitor = { wishlistCount: 0, cartCount: 0, cartTotalMinor: 0 };

interface SiteHeaderProps {
  readonly settings: StoreSettings;
  readonly country: Country;
  readonly paths: Paths;
  readonly nav: readonly NavItem[];
  /** Options for the search category filter. */
  readonly searchCategories: readonly { readonly slug: string; readonly name: string }[];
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

function TopBar({ settings, country, paths }: Pick<SiteHeaderProps, "settings" | "country" | "paths">): ReactElement {
  return (
    <div className="bg-black-950 text-label text-gray-200">
      <Container className="hidden h-[38px] items-center justify-between gap-6 md:flex">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5">
            <Icon name="pin" size={15} className="text-red-600" />
            {settings.location}
          </span>
          <span>{settings.topBarMessage}</span>
          <span className="flex items-center gap-1.5">
            <Icon name="truck" size={15} className="text-red-600" />
            Delivery across {country.name}
          </span>
        </div>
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
      <p className="flex h-[30px] items-center justify-center gap-1.5 text-tag md:hidden">
        <Icon name="truck" size={13} className="text-red-600" />
        Delivery across {country.name}, Pay with M-Pesa or card
      </p>
    </div>
  );
}

interface SearchFormProps {
  readonly action: string;
  readonly categories: SiteHeaderProps["searchCategories"];
  readonly compact?: boolean;
  readonly className?: string;
}

/** Plain GET form: works without JavaScript. */
function SearchForm({ action, categories, compact, className }: SearchFormProps): ReactElement {
  return (
    <form action={action} method="get" role="search" className={cn("flex h-12 overflow-hidden rounded-sm border-2 border-red-600 bg-white", className)}>
      {compact ? null : (
        <label className="relative flex items-center border-r border-gray-300 bg-gray-100">
          <span className="sr-only">Category</span>
          <select name="category" defaultValue="" className="h-full appearance-none bg-transparent pr-9 pl-4 text-body-s text-gray-700 focus:outline-none">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={14} className="pointer-events-none absolute right-3 text-gray-500" />
        </label>
      )}
      <label className="flex flex-1">
        <span className="sr-only">Search</span>
        <input
          type="search"
          name="q"
          placeholder={compact ? "Search parts or vehicle..." : "Search parts, vehicles, laptops or phones..."}
          className="w-full px-4 text-body-s placeholder:text-gray-500 focus:outline-none"
        />
      </label>
      <button type="submit" className="flex items-center gap-2 bg-red-600 px-4 font-bold text-white hover:bg-red-700 md:px-6">
        <Icon name="search" size={18} strokeWidth={2.2} />
        <span className={compact ? "sr-only" : "text-body"}>Search</span>
      </button>
    </form>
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
      <HeaderAction
        href={paths.cart}
        icon="cart"
        caption="Cart"
        value={formatMoney(visitor.cartTotalMinor)}
        count={visitor.cartCount}
      />
    </nav>
  );
}

interface HeaderActionProps {
  readonly href: string;
  readonly icon: IconName;
  readonly caption: string;
  readonly value: string;
  /** Number on the icon; a count is always shown as a number, never a bare dot. */
  readonly count?: number;
  readonly className?: string;
}

function HeaderAction({ href, icon, caption, value, count, className }: HeaderActionProps): ReactElement {
  return (
    <Link href={href} className={cn("flex items-center gap-2 hover:text-red-600", className)} aria-label={`${caption}: ${value}`}>
      <span className="relative">
        <Icon name={icon} />
        {count ? (
          <span className="absolute -top-2 -right-2 flex size-[18px] items-center justify-center rounded-full bg-red-600 text-tag font-extrabold text-white">
            {count}
          </span>
        ) : null}
      </span>
      <span className="hidden flex-col text-label leading-tight md:flex">
        <span className="text-gray-500">{caption}</span>
        <span className="font-bold">{value}</span>
      </span>
    </Link>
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
