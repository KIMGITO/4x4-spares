"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export interface Tab {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
}

/** Client part of the mobile tab bar: highlights the current tab. */
export function MobileTabBarLinks({ tabs }: { readonly tabs: readonly Tab[] }): ReactElement {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white md:hidden">
      <ul className="flex justify-around pt-2 pb-2.5">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex flex-col items-center gap-0.5 text-tag font-semibold", active ? "text-red-600" : "text-gray-700")}
              >
                <Icon name={tab.icon} size={22} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
