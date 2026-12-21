"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactElement, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/control";
import { Dropdown } from "@/components/ui/dropdown";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { findVehicleByChassis, type VehicleOption, vehicleMakes, vehicleYears } from "@/lib/vehicles";
import { useVehicleStore } from "@/stores/vehicle-store";

interface VehicleFinderProps {
  readonly vehicles: readonly VehicleOption[];
  /** Where results open: the vehicle page, e.g. "/ke/vehicles". */
  readonly vehiclesPath: string;
  /** Plain-form fallback target (no JavaScript): the shop page. */
  readonly shopPath: string;
  readonly requestPartPath: string;
  /** Mobile home: Make and Model only, full-width button (screen 6). */
  readonly compact?: boolean;
  readonly className?: string;
}

/**
 * "Find parts that fit your 4x4" (screens 1 and 6; flows.md Find a part step 1).
 * Make, model, year, or a chassis number. The choice is saved as the selected vehicle (test C-01).
 */
export function VehicleFinder({ vehicles, vehiclesPath, shopPath, requestPartPath, compact, className }: VehicleFinderProps): ReactElement {
  const router = useRouter();
  const selectVehicle = useVehicleStore((state) => state.select);
  const [make, setMake] = useState("");
  const [slug, setSlug] = useState("");
  const [year, setYear] = useState("");
  const [chassis, setChassis] = useState("");
  const [error, setError] = useState<string | null>(null);

  const makes = useMemo(() => vehicleMakes(vehicles).map((m) => ({ value: m, label: m })), [vehicles]);
  const models = useMemo(() => vehicles.filter((v) => v.make === make).map((v) => ({ value: v.slug, label: v.model })), [vehicles, make]);
  const chosen = vehicles.find((v) => v.slug === slug);
  const years = chosen ? vehicleYears(chosen).map((y) => ({ value: String(y), label: String(y) })) : [];

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const byChassis = chassis.trim() ? findVehicleByChassis(vehicles, chassis) : undefined;
    if (chassis.trim() && !byChassis) {
      setError("We could not match that chassis number.");
      return;
    }
    const vehicle = byChassis ?? chosen;
    if (!vehicle) {
      setError(make ? "Choose a model." : "Choose a make and model, or enter a chassis number.");
      return;
    }
    const pickedYear = byChassis ? undefined : Number(year) || undefined;
    selectVehicle({ slug: vehicle.slug, make: vehicle.make, model: vehicle.model, year: pickedYear });
    router.push(`${vehiclesPath}/${vehicle.slug}${pickedYear ? `?year=${pickedYear}` : ""}`);
  }

  return (
    <form action={shopPath} method="get" onSubmit={onSubmit} className={cn("rounded-md bg-white p-4 text-black-900 md:p-5", className)} noValidate>
      <p className="mb-3 flex items-center gap-2 text-body-s font-bold uppercase">
        <Icon name="car" size={18} className="text-red-600" />
        Find parts that fit your 4x4
      </p>
      <div className={cn("grid gap-3", compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-[1fr_1fr_1fr_1.3fr_auto] md:items-end")}>
        <FinderField label="Make" hidden={compact}>
          <Dropdown
            label="Make"
            placeholder="Make"
            options={makes}
            value={make}
            onChange={(value) => {
              setMake(value);
              setSlug("");
              setYear("");
              setError(null);
            }}
          />
        </FinderField>
        <FinderField label="Model" hidden={compact}>
          <Dropdown
            label="Model"
            name="vehicle"
            placeholder="Model"
            options={models}
            value={slug}
            disabled={!make}
            onChange={(value) => {
              setSlug(value);
              setYear("");
              setError(null);
            }}
          />
        </FinderField>
        {compact ? null : (
          <>
            <FinderField label="Year">
              <Dropdown label="Year" name="year" placeholder="Year" options={years} value={year} disabled={!chosen} onChange={setYear} />
            </FinderField>
            <FinderField label="Chassis no.">
              <input
                name="chassis"
                value={chassis}
                onChange={(event) => {
                  setChassis(event.target.value);
                  setError(null);
                }}
                placeholder="e.g. GRJ150"
                aria-label="Chassis number"
                autoComplete="off"
                className={cn(controlClass, "h-11")}
              />
            </FinderField>
          </>
        )}
        <Button type="submit" size="md" className={cn(compact ? "col-span-2" : "col-span-2 md:col-span-1")}>
          {compact ? null : <Icon name="search" size={16} strokeWidth={2.2} />}
          {compact ? "Search my car" : "Search"}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-label text-red-600">
          {error}{" "}
          <Link href={requestPartPath} className="font-bold underline">
            Request a part
          </Link>{" "}
          and we will find it.
        </p>
      ) : null}
    </form>
  );
}

/** Small label above each finder control; on compact layouts the label is for screen readers only. */
function FinderField({ label, hidden, children }: { readonly label: string; readonly hidden?: boolean; readonly children: ReactElement }): ReactElement {
  return (
    <div className="flex flex-col gap-1">
      <span aria-hidden className={cn("truncate text-label font-semibold whitespace-nowrap text-gray-700", hidden && "sr-only")}>
        {label}
      </span>
      {children}
    </div>
  );
}
