"use client";

import type { ReactElement, ReactNode } from "react";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useNavigationStore } from "@/stores/navigation-store";

const SKELETON_CARDS = 8;

const MESSAGES = { search: "Searching…", filter: "Updating results…" } as const;

/**
 * The results area of a listing. While a search or filter change is loading, it says so and shows
 * skeleton cards in place of the old results (D-72); the server-rendered results stay in the HTML otherwise.
 */
export function PendingResults({ children }: { readonly children: ReactNode }): ReactElement {
  const pending = useNavigationStore((state) => state.pending);
  return (
    <div aria-busy={pending ? true : undefined} className="flex flex-col gap-5">
      <p role="status" className={pending ? "flex items-center gap-2 text-body-s font-semibold text-black-900" : "sr-only"}>
        {pending ? (
          <>
            <Spinner className="text-red-600" />
            {MESSAGES[pending]}
          </>
        ) : null}
      </p>
      {pending ? <ProductGridSkeleton count={SKELETON_CARDS} /> : children}
    </div>
  );
}
