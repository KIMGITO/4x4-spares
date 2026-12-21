import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import { COUNTRY_CODES, isCountryCode } from "@/lib/countries";
import { StoreHydration } from "@/stores/store-hydration";

/**
 * Every country path (/ke). The store pages (header, footer) are in (store); sign-in has its own
 * full-screen layout (screens 8 to 10). Every valid country is prerendered and anything else is a 404,
 * so blocking here costs nothing on real navigations. Pages below set their own instant validation.
 */
export const instant = false;

/** Every live country is prerendered: /ke today; /ug and /tz once added to COUNTRIES. */
export function generateStaticParams(): { country: string }[] {
  return COUNTRY_CODES.map((country) => ({ country }));
}

export default async function CountryLayout({ children, params }: LayoutProps<"/[country]">): Promise<ReactElement> {
  const { country } = await params;
  if (!isCountryCode(country)) notFound();
  return (
    <>
      {children}
      <StoreHydration />
    </>
  );
}
