import type { ReactElement } from "react";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Container } from "@/components/ui/layout";

const PLACEHOLDER_CARDS = 8;

/** First load of a listing: the page outline with skeleton cards and a "Loading results" line (D-72). */
export function ListingFallback(): ReactElement {
  return (
    <Container className="pb-12" aria-busy="true">
      <div className="h-[52px]" />
      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="hidden h-[600px] rounded-md border border-gray-200 bg-white lg:block" />
        <div className="flex flex-col gap-5">
          <div className="h-[120px] rounded-md bg-black-950" />
          <p role="status" className="flex items-center gap-2 text-body-s font-semibold">
            <Spinner className="text-red-600" />
            Loading results…
          </p>
          <ProductGridSkeleton count={PLACEHOLDER_CARDS} />
        </div>
      </div>
    </Container>
  );
}
