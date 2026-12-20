import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { Icon } from "@/components/ui/icon";

export interface CategoryTile {
  readonly name: string;
  readonly href: string;
  readonly imageUrl: string;
}

/** Category cards on the home page: a row of five on desktop, a swipeable row of circles on mobile (screens 1, 6). */
export function CategoryTiles({ tiles }: { readonly tiles: readonly CategoryTile[] }): ReactElement {
  return (
    <ul className="-mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
      {tiles.map((tile) => (
        <li key={tile.href} className="shrink-0">
          <Link href={tile.href} className="group flex w-20 flex-col items-center gap-2 text-center md:w-auto md:rounded-md md:border md:border-gray-200 md:bg-white md:p-5">
            <span className="relative size-16 overflow-hidden rounded-full border border-gray-200 bg-white md:size-24 md:border-0">
              <Image src={tile.imageUrl} alt="" fill sizes="96px" className="object-cover" />
            </span>
            <span className="text-label font-semibold md:text-body-s md:font-bold">{tile.name}</span>
            <span className="hidden items-center gap-1 text-label font-bold text-red-600 group-hover:text-red-700 md:flex">
              Shop now
              <Icon name="chevronRight" size={14} strokeWidth={2.2} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
