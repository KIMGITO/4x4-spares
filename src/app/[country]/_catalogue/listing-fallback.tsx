import type { ReactElement } from "react";
import { Container } from "@/components/ui/layout";

const PLACEHOLDER_CARDS = 8;

/** Plain grey blocks while a listing loads: no shimmer or animation (CLAUDE.md section 5). */
export function ListingFallback(): ReactElement {
  return (
    <Container className="pb-12" aria-busy="true">
      <div className="h-[52px]" />
      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        <div className="hidden h-[600px] rounded-md border border-gray-200 bg-white lg:block" />
        <div className="flex flex-col gap-5">
          <div className="h-[120px] rounded-md bg-black-950" />
          <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {Array.from({ length: PLACEHOLDER_CARDS }, (_, index) => (
              <li key={index} className="h-[360px] rounded-md border border-gray-200 bg-white" />
            ))}
          </ul>
        </div>
      </div>
    </Container>
  );
}
