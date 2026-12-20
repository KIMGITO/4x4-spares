import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Logo } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/button";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { getStoreSettings } from "@/server/store-settings";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Branded 404 for addresses outside any country store. */
export default async function NotFound(): Promise<ReactElement> {
  const { storeName } = await getStoreSettings(DEFAULT_COUNTRY);
  const p = paths(DEFAULT_COUNTRY);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
      <Logo storeName={storeName} height={56} href={p.home} />
      <h1 className="font-display text-h1 font-extrabold">Page not found</h1>
      <p className="max-w-md text-body text-gray-700">This address does not exist. Search for your part or go back to the store.</p>
      <div className="flex gap-3">
        <ButtonLink href={p.home}>Go to the store</ButtonLink>
        <ButtonLink href={p.requestPart} variant="outline">
          Request a part
        </ButtonLink>
      </div>
    </main>
  );
}
