"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, type ReactElement, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { syncSelectedVehicle, toggleWishlist } from "@/app/[country]/(store)/account/actions";
import type { AccountSummary } from "@/lib/account-summary";
import { useVehicleStore } from "@/stores/vehicle-store";

interface AccountContextValue {
  /** Null until loaded (the page itself is static and the same for everyone). */
  readonly summary: AccountSummary | null;
  readonly isSaved: (productId: string) => boolean;
  /** Saves or removes a product; signed-out visitors are sent to sign-in and back. */
  readonly toggleSaved: (productId: string) => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside <AccountProvider>.");
  return value;
}

async function loadSummary(): Promise<AccountSummary> {
  const response = await fetch("/api/account/summary", { cache: "no-store", credentials: "same-origin" });
  return (await response.json()) as AccountSummary;
}

/**
 * Who is signed in, their wishlist and garage, for the header and the hearts. Loaded once per
 * visit after the page shows, so store pages stay cached and identical for every visitor.
 * Keeps My garage in step with the vehicle chosen in "Find parts" (D-77).
 */
export function AccountProvider({ signInPath, children }: { readonly signInPath: string; readonly children: ReactNode }): ReactElement {
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const vehicle = useVehicleStore((state) => state.vehicle);

  const refresh = useCallback(async () => setSummary(await loadSummary()), []);

  useEffect(() => {
    let current = true;
    void loadSummary().then((loaded) => {
      if (current) setSummary(loaded);
    });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!summary?.signedIn || !vehicle) return;
    const saved = summary.garage.some((entry) => entry.slug === vehicle.slug && entry.year === (vehicle.year ?? null));
    if (!saved) void syncSelectedVehicle({ vehicle: vehicle.slug, year: vehicle.year ? String(vehicle.year) : "" }).then(refresh);
  }, [summary, vehicle, refresh]);

  const value = useMemo<AccountContextValue>(() => {
    const wishlist = summary?.signedIn ? summary.wishlist : [];
    return {
      summary,
      isSaved: (productId) => wishlist.includes(productId),
      toggleSaved: async (productId) => {
        const result = await toggleWishlist(productId);
        if ("signIn" in result) {
          router.push(`${signInPath}?next=${encodeURIComponent(pathname)}`);
          return;
        }
        if ("saved" in result) {
          setSummary((current) =>
            current?.signedIn
              ? { ...current, wishlist: result.saved ? [productId, ...current.wishlist] : current.wishlist.filter((id) => id !== productId) }
              : current,
          );
        }
      },
    };
  }, [summary, router, pathname, signInPath]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
