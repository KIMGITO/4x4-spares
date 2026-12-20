import type { ReactElement, ReactNode } from "react";
import { Logo } from "@/components/ui/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import type { Country } from "@/lib/countries";
import { ADMIN_PATHS } from "@/lib/paths";
import { AdminNavLinks } from "./admin-nav-links";

export interface AdminNavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
  /** Number shown on the item (open orders, unread messages). Never a bare dot. */
  readonly count?: number;
}

/** Sidebar order from the admin designs (A1). Items are filtered by role on the server before render. */
export const ADMIN_NAV: readonly AdminNavItem[] = [
  { label: "Overview", href: ADMIN_PATHS.home, icon: "grid" },
  { label: "Orders", href: ADMIN_PATHS.orders, icon: "box" },
  { label: "Products", href: ADMIN_PATHS.products, icon: "tag" },
  { label: "Messages", href: ADMIN_PATHS.messages, icon: "message" },
  { label: "Customers", href: ADMIN_PATHS.customers, icon: "users" },
  { label: "Payments", href: ADMIN_PATHS.payments, icon: "card" },
  { label: "Shipping", href: ADMIN_PATHS.shipping, icon: "truck" },
  { label: "Content", href: ADMIN_PATHS.content, icon: "content" },
  { label: "Reviews", href: ADMIN_PATHS.reviews, icon: "star" },
  { label: "Analytics", href: ADMIN_PATHS.analytics, icon: "analytics" },
  { label: "Security & team", href: ADMIN_PATHS.security, icon: "lock" },
  { label: "Settings", href: ADMIN_PATHS.settings, icon: "settings" },
];

export interface AdminStaff {
  readonly name: string;
  readonly role: string;
}

interface AdminShellProps {
  readonly storeName: string;
  readonly country: Country;
  readonly staff: AdminStaff;
  readonly nav: readonly AdminNavItem[];
  readonly idleMinutes: number;
  readonly children: ReactNode;
}

/** Black sidebar, white top bar, grey content area (A1 to A15). */
export function AdminShell({ storeName, country, staff, nav, idleMinutes, children }: AdminShellProps): ReactElement {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-[248px] shrink-0 flex-col gap-1 bg-black-950 px-4 py-5.5">
        <Logo storeName={storeName} tone="white" height={58} href={ADMIN_PATHS.home} className="mx-1.5 mb-1 self-start" />
        <p className="mx-2 mt-3.5 mb-2 text-tag font-extrabold tracking-[0.14em] text-gray-500">ADMIN</p>
        <AdminNavLinks items={nav} />
        <div className="mt-auto rounded-md border border-black-800 bg-black-900 p-3.5 text-label text-gray-450">
          <p className="flex items-center gap-2 text-body-s font-bold text-white">
            <Icon name="shieldCheck" size={16} className="text-green-500" />
            Secure session
          </p>
          2FA verified, auto sign-out after {idleMinutes} min idle
        </div>
      </aside>
      <div className="flex flex-1 flex-col bg-gray-100">
        <header className="flex h-[68px] items-center gap-4 border-b border-gray-200 bg-white px-7">
          <form role="search" action={ADMIN_PATHS.orders} className="flex h-[42px] max-w-[460px] flex-1 items-center gap-2.5 rounded-sm border border-gray-300 px-3.5">
            <Icon name="search" size={18} className="text-gray-500" />
            <label className="flex-1">
              <span className="sr-only">Search orders, products, customers</span>
              <input
                type="search"
                name="q"
                placeholder="Search orders, products, customers..."
                className="w-full text-body-s placeholder:text-gray-500 focus:outline-none"
              />
            </label>
          </form>
          <div className="ml-auto flex items-center gap-4">
            <span className="flex h-[30px] items-center gap-1.5 rounded-full bg-gray-100 px-2.5 text-label font-bold">
              <Icon name="globe" size={14} />
              {country.name}, {country.currency}
            </span>
            <div className="flex items-center gap-2.5 border-l border-gray-200 pl-4">
              <span className="flex size-[38px] items-center justify-center rounded-full bg-red-600 font-extrabold text-white" aria-hidden>
                {initials(staff.name)}
              </span>
              <div className="text-label leading-snug">
                <p className="font-bold">{staff.name}</p>
                <p className="text-gray-500">{staff.role}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="px-7 py-6.5">{children}</main>
      </div>
    </div>
  );
}

const MAX_INITIALS = 2;

/** "Admin K." → "AK". */
export function initials(name: string): string {
  // One or more whitespace characters: splits "Admin K." → ["Admin", "K."]; matches " " and "\t", rejects "-" and "".
  // https://regex101.com/?flavor=javascript&regex=%5Cs%2B&testString=Admin%20K.%0AMary-Wanjiru
  const WHITESPACE = /\s+/;
  return name
    .split(WHITESPACE)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface AdminPageHeaderProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly actions?: ReactNode;
}

/** Page title, subtitle and action buttons at the top of every admin page. */
export function AdminPageHeader({ title, subtitle, actions }: AdminPageHeaderProps): ReactElement {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-h2 font-extrabold">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-body-s text-gray-500">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex gap-2.5">{actions}</div> : null}
    </div>
  );
}
