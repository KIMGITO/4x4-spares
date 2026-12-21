"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactElement, type ReactNode, useEffect } from "react";
import { useHydrated } from "@/stores/use-hydrated";
import { type SelectedVehicle, useVehicleStore } from "@/stores/vehicle-store";

interface VehicleSyncProps {
  /** The vehicle in the URL (or the vehicle page's own vehicle), if any. */
  readonly current?: SelectedVehicle;
  /** Pages that list parts apply the saved vehicle to the URL when it has none. */
  readonly applySaved?: boolean;
}

/**
 * Keeps the selected vehicle and the URL in step (test C-01: "vehicle stays selected on other pages").
 * A vehicle in the URL becomes the selected vehicle; on parts listings without one, the saved
 * vehicle is added to the URL so the server filters by it.
 */
export function VehicleSync({ current, applySaved }: VehicleSyncProps): null {
  const hydrated = useHydrated(useVehicleStore);
  const saved = useVehicleStore((state) => state.vehicle);
  const select = useVehicleStore((state) => state.select);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { slug, make, model, year } = current ?? {};

  // A vehicle in the URL becomes the selected one. Runs when the URL's vehicle changes only, never when the
  // saved vehicle changes: otherwise "Change vehicle" (which clears it) would be undone by the page being left.
  useEffect(() => {
    if (hydrated && slug && make && model) select({ slug, make, model, year });
  }, [hydrated, slug, make, model, year, select]);

  // No vehicle in the URL: apply the saved one, so the server filters by it.
  useEffect(() => {
    if (!hydrated || slug || !applySaved || !saved) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("vehicle", saved.slug);
    if (saved.year) params.set("year", String(saved.year));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [hydrated, slug, saved, applySaved, router, pathname, searchParams]);

  return null;
}

/** A link that also forgets the selected vehicle ("Change vehicle", "Clear all"). */
export function ClearVehicleLink({
  href,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  readonly href: string;
  readonly className?: string;
  readonly children: ReactNode;
  readonly "aria-label"?: string;
}): ReactElement {
  const clear = useVehicleStore((state) => state.clear);
  return (
    <Link href={href} className={className} aria-label={ariaLabel} scroll={false} onClick={() => clear()}>
      {children}
    </Link>
  );
}
