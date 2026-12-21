"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export interface AccountNavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
}

/** My account menu (screen 11; D-75). A list on desktop, a sideways-scrolling row on phones. */
export function AccountNav({ items, signOut }: { readonly items: readonly AccountNavItem[]; readonly signOut: () => Promise<void> }): ReactElement {
  const pathname = usePathname();
  // The overview (My orders) is active only on its own page; others also match their sub-pages.
  const active = (href: string, index: number): boolean => (index === 0 ? pathname === href : pathname.startsWith(href));
  const row = "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-sm px-3 py-2.5 text-body font-semibold transition-colors duration-150 lg:px-4";
  return (
    <nav aria-label="My account">
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
        {items.map((item, index) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active(item.href, index) ? "page" : undefined}
              className={cn(row, active(item.href, index) ? "bg-red-50 text-red-600" : "text-black-900 hover:bg-gray-100")}
            >
              <Icon name={item.icon} size={20} />
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <form action={signOut}>
            <button type="submit" className={cn(row, "w-full text-black-900 hover:bg-gray-100")}>
              <Icon name="signOut" size={20} />
              Sign out
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
