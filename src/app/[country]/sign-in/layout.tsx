import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { Logo } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { currentYear } from "@/server/current-year";
import { getStoreSettings } from "@/server/store-settings";

/** Reads the country before rendering, like the country layout above it (see ../layout.tsx). */
export const instant = false;

/**
 * Sign-in screens (8, 9, 10): no store header or footer. Desktop: dark photo panel with the logo
 * and headline only (D-74), the form card on grey. Phones: back arrow, logo, then the form on white.
 */
export default async function SignInLayout({ children, params }: LayoutProps<"/[country]/sign-in">): Promise<ReactElement> {
  const p = paths(toCountryCode((await params).country));
  const [{ storeName }, year] = await Promise.all([getStoreSettings(toCountryCode((await params).country)), currentYear()]);
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[43fr_57fr] lg:bg-gray-100">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-black-950 p-12 text-white lg:flex">
        <Image src="/sample/hero-cars.webp" alt="" fill priority sizes="620px" className="object-cover object-right opacity-25" />
        <Logo storeName={storeName} tone="white" height={88} href={p.home} className="relative self-start" />
        <p className="relative font-display text-h1 font-extrabold">
          The right part.
          <br />
          <span className="text-red-600">Any terrain.</span>
        </p>
        <p className="relative text-body-s text-gray-400">
          © {year} {storeName}
        </p>
      </aside>
      <div className="flex flex-col px-4 pb-10 lg:items-center lg:justify-center lg:px-8 lg:py-12">
        <div className="relative flex h-16 items-center justify-center lg:hidden">
          <Link href={p.home} aria-label="Back to the store" className="absolute left-0 flex size-10 items-center justify-center text-black-900">
            <Icon name="chevronLeft" />
          </Link>
          <Logo storeName={storeName} height={36} href={p.home} />
        </div>
        <main className="w-full lg:max-w-[460px] lg:rounded-md lg:border lg:border-gray-200 lg:bg-white lg:p-9 lg:shadow-sm">{children}</main>
      </div>
    </div>
  );
}
