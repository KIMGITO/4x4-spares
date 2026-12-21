import { type ReactElement, Suspense } from "react";
import { AccountNav, type AccountNavItem } from "@/components/account/account-nav";
import { Container } from "@/components/ui/layout";
import { GoogleMark } from "@/components/ui/brand";
import { type CountryCode, toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { getCustomer } from "@/server/auth/customer";
import { getSignInMethods } from "@/server/account/queries";
import { signOut } from "./actions";

/** Reads the country before rendering, like the store layout above it. */
export const instant = false;

/** My account (screen 11): menu on the left, the chosen section on the right. Every page checks the session itself. */
export default async function AccountLayout({ children, params }: LayoutProps<"/[country]/account">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const items: readonly AccountNavItem[] = [
    { label: "My orders", href: p.account, icon: "orders" },
    { label: "My garage", href: p.garage, icon: "car" },
    { label: "Wishlist", href: p.wishlist, icon: "heart" },
    { label: "Addresses", href: p.addresses, icon: "pin" },
    { label: "Login & security", href: p.security, icon: "lock" },
    { label: "Privacy", href: p.privacy, icon: "shield" },
  ];
  return (
    <Container className="py-6 md:py-8">
      <div className="grid items-start gap-5 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-6">
        <aside className="flex min-w-0 flex-col gap-4 lg:rounded-md lg:border lg:border-gray-200 lg:bg-white lg:p-4">
          <Suspense fallback={<div className="h-14" />}>
            <AccountOwner />
          </Suspense>
          <AccountNav items={items} signOut={signOut.bind(null, country satisfies CountryCode)} />
        </aside>
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
    </Container>
  );
}

/** Letters in the round badge: "James Mwangi" -> "JM". */
const INITIALS = 2;

/** "JM, James M., Signed in with Google" at the top of the menu. */
async function AccountOwner(): Promise<ReactElement | null> {
  const customer = await getCustomer();
  if (!customer) return null;
  const methods = await getSignInMethods(customer.id);
  const words = customer.name.trim().split(" ").filter(Boolean);
  const initials = words.slice(0, INITIALS).map((word) => word[0]?.toUpperCase() ?? "").join("");
  const shortName = words.length > 1 ? `${words[0]} ${words[1]?.[0] ?? ""}.` : customer.name;
  const via = (methods.google && "Google") || (methods.password && "email") || "phone";
  return (
    <div className="flex items-center gap-3 lg:px-1 lg:pt-1">
      <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-black-900 font-display text-body font-extrabold text-white">
        {initials || "?"}
      </span>
      <div className="min-w-0">
        <p className="truncate text-body font-bold">{shortName}</p>
        <p className="flex items-center gap-1.5 text-label text-gray-500">
          {via === "Google" ? <GoogleMark size={12} /> : null}
          Signed in with {via}
        </p>
      </div>
    </div>
  );
}
