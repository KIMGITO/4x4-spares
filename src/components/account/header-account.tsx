"use client";

import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { HeaderAction } from "@/components/layout/header-action";
import { useAccount } from "./account-provider";

/** Header Account and Wishlist links (screen 1): "Sign in" for visitors, the first name once signed in. */
/** Only plain strings: functions cannot be passed to a client component. */
export interface HeaderAccountLinks {
  readonly account: string;
  readonly signIn: string;
  readonly wishlist: string;
}

export function HeaderAccount({ paths }: { readonly paths: HeaderAccountLinks }): ReactElement {
  const { summary } = useAccount();
  const pathname = usePathname();
  const signedIn = summary?.signedIn === true;
  const signInHref = pathname.startsWith(paths.account) ? paths.signIn : `${paths.signIn}?next=${encodeURIComponent(pathname)}`;
  const count = summary?.signedIn ? summary.wishlist.length : 0;
  return (
    <>
      <HeaderAction href={signedIn ? paths.account : signInHref} icon="user" caption="Account" value={summary?.signedIn ? summary.firstName : "Sign in"} />
      <HeaderAction href={paths.wishlist} icon="heart" caption="Wishlist" value={String(count)} className="hidden md:flex" />
    </>
  );
}
