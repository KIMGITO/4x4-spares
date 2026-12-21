"use client";

import Link from "next/link";
import type { MouseEvent, ReactElement } from "react";
import { removableChipClass } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { usePendingNavigation } from "@/stores/navigation-store";
import { useVehicleStore } from "@/stores/vehicle-store";

interface RemoveFilterChipProps {
  /** The same listing without this filter. */
  readonly href: string;
  readonly label: string;
  /** Removing it also forgets the selected vehicle. */
  readonly clearsVehicle?: boolean;
}

/**
 * An applied filter; tapping anywhere on it removes the filter. The chip shows that it heard the tap and
 * the results area shows that it is loading (D-91). Still a plain link, so it works without JavaScript.
 */
export function RemoveFilterChip({ href, label, clearsVehicle }: RemoveFilterChipProps): ReactElement {
  const { navigate, isPending } = usePendingNavigation("filter");
  const clearVehicle = useVehicleStore((state) => state.clear);

  function onClick(event: MouseEvent<HTMLAnchorElement>): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (isPending) return;
    if (clearsVehicle) clearVehicle();
    navigate(href, { scroll: false });
  }

  return (
    <Link href={href} scroll={false} onClick={onClick} aria-label={`Remove filter: ${label}`} aria-busy={isPending || undefined} className={removableChipClass}>
      {label}
      <span className="flex size-6 items-center justify-center rounded-full bg-white text-black-900 transition-colors duration-150 group-hover:bg-black-900 group-hover:text-white">
        {isPending ? <Spinner /> : <Icon name="close" size={14} strokeWidth={2.4} />}
      </span>
    </Link>
  );
}
