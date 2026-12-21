import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

export interface StripItem {
  readonly href: string;
  readonly name: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
}

/**
 * Small thumbnails with the name only, in one row that scrolls sideways ("Often bought together",
 * D-79). A pointer to other products, not a second place to buy: no price, tags or buttons.
 */
export function ProductStrip({ items }: { readonly items: readonly StripItem[] }): ReactElement {
  return (
    <ul className="flex gap-3 overflow-x-auto overscroll-x-contain">
      {items.map((item) => (
        <li key={item.href} className="w-24 shrink-0 md:w-28">
          <Link href={item.href} className="group flex flex-col gap-1.5">
            <span className="relative block aspect-square overflow-hidden rounded-xs border border-gray-200 bg-white">
              <Image src={item.imageUrl} alt={item.imageAlt} fill sizes="112px" className="object-contain p-1" loading="lazy" />
            </span>
            <span className="line-clamp-2 text-label text-gray-700 group-hover:text-red-600">{item.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
