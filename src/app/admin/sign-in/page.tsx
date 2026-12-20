import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Logo } from "@/components/ui/brand";
import { Card } from "@/components/ui/layout";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { getStoreSettings } from "@/server/store-settings";

export const metadata: Metadata = { title: "Staff sign-in" };

/** Phase 1 placeholder. Staff sign-in with 2FA (A0) is built in Phase 5. */
export default async function AdminSignInPage(): Promise<ReactElement> {
  const { storeName } = await getStoreSettings(DEFAULT_COUNTRY);
  return (
    <main className="flex min-h-screen items-center justify-center bg-black-950 p-4">
      <Card className="w-full max-w-sm p-8 text-center">
        <Logo storeName={storeName} height={56} className="mx-auto" />
        <h1 className="mt-6 font-display text-h2 font-extrabold">Staff sign-in</h1>
        <p className="mt-2 text-body-s text-gray-500">Staff sign-in with two-factor authentication is built in Phase 5.</p>
      </Card>
    </main>
  );
}
