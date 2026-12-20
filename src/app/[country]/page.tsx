import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Container } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Genuine Japanese 4x4 parts in Kenya",
  // Placeholder until the Phase 2 home page; keep it out of search results.
  robots: { index: false, follow: false },
};

/** Phase 1 placeholder. The home page (screens 1 and 6) is built in Phase 2. */
export default function HomePage(): ReactElement {
  return (
    <Container className="py-16">
      <h1 className="font-display text-h1 font-extrabold md:text-display">
        The right part.
        <span className="block text-red-600">Any terrain.</span>
      </h1>
      <p className="mt-4 max-w-xl text-body-l text-gray-700">The store opens in Phase 2. The header, footer and components on this page are the Phase 1 foundation.</p>
    </Container>
  );
}
