import Link from "next/link";
import type { ReactElement } from "react";
import { cn } from "@/lib/cn";
import { pageList } from "@/lib/pagination";

interface PaginationProps {
  readonly page: number;
  readonly pageCount: number;
  /** Link for a page number. */
  readonly hrefFor: (page: number) => string;
}

const itemClass = "flex size-10 items-center justify-center rounded-sm border text-body-s font-bold";

/** "1 2 3 … 12" page links (screen 2). Nothing when everything fits on one page. */
export function Pagination({ page, pageCount, hrefFor }: PaginationProps): ReactElement | null {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pages">
      <ul className="flex items-center gap-2">
        {pageList(page, pageCount).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} aria-hidden className={cn(itemClass, "border-gray-200 bg-white text-gray-500")}>
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(itemClass, item === page ? "border-red-600 bg-red-600 text-white" : "border-gray-200 bg-white text-black-900 hover:border-black-900")}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
