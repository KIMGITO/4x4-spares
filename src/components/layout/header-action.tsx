import Link from "next/link";
import type { ReactElement } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export interface HeaderActionProps {
  readonly href: string;
  readonly icon: IconName;
  readonly caption: string;
  readonly value: string;
  /** Number on the icon; a count is always shown as a number, never a bare dot. */
  readonly count?: number;
  readonly className?: string;
}

/** Account, wishlist and cart links in the header: icon, caption and value. */
export function HeaderAction({ href, icon, caption, value, count, className }: HeaderActionProps): ReactElement {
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

