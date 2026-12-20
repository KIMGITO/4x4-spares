"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { ADMIN_PATHS } from "@/lib/paths";
import type { AdminNavItem } from "./admin-shell";

/** Overview matches only "/admin"; other items also match their sub-pages ("/admin/orders/123"). */
function isActive(pathname: string, href: string): boolean {
  return href === ADMIN_PATHS.home ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavLinks({ items }: { readonly items: readonly AdminNavItem[] }): ReactElement {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-col gap-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-3.5 py-2.75 text-body-s font-semibold transition-colors duration-150",
                  active ? "bg-red-600 text-white" : "text-gray-450 hover:bg-black-900 hover:text-white",
                )}
              >
                <Icon name={item.icon} size={19} className={active ? "text-white" : "text-gray-400"} />
                <span className="flex-1">{item.label}</span>
                {item.count ? (
                  <span
                    className={cn(
                      "rounded-full px-1.75 py-px text-tag font-extrabold",
                      active ? "bg-white text-red-600" : "bg-red-600 text-white",
                    )}
                  >
                    {item.count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
