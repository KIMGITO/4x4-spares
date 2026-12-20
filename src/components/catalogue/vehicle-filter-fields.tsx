"use client";

import { type ReactElement, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Select } from "@/components/ui/form";
import { type VehicleOption, vehicleYears } from "@/lib/vehicles";

interface VehicleFilterFieldsProps {
  readonly vehicles: readonly VehicleOption[];
  readonly vehicle?: string;
  readonly year?: number;
}

/** "Vehicle: Model, Year" in the shop filters (screen 2). Choosing a model clears the year, then applies. */
export function VehicleFilterFields({ vehicles, vehicle, year }: VehicleFilterFieldsProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [slug, setSlug] = useState(vehicle ?? "");
  const [pickedYear, setPickedYear] = useState(year ? String(year) : "");
  const chosen = vehicles.find((v) => v.slug === slug);

  const submit = (): void => ref.current?.closest("form")?.requestSubmit();

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <Select
        label="Model"
        name="vehicle"
        placeholder="Any model"
        options={[{ value: "", label: "Any model" }, ...vehicles.map((v) => ({ value: v.slug, label: `${v.make} ${v.model}` }))]}
        value={slug}
        onChange={(value) => {
          // Commit both values before the form reads them.
          flushSync(() => {
            setSlug(value);
            setPickedYear("");
          });
          submit();
        }}
      />
      <Select
        label="Year"
        name="year"
        placeholder="Any year"
        disabled={!chosen}
        options={[{ value: "", label: "Any year" }, ...(chosen ? vehicleYears(chosen).map((y) => ({ value: String(y), label: String(y) })) : [])]}
        value={pickedYear}
        onChange={(value) => {
          flushSync(() => setPickedYear(value));
          submit();
        }}
      />
    </div>
  );
}
