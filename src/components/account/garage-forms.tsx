"use client";

import { useRouter } from "next/navigation";
import type { ReactElement } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { ResultMessage } from "@/components/sign-in/sign-in-forms";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import type { ActionResult } from "@/lib/action-result";
import { garageVehicleSchema } from "@/lib/schemas/account";
import { type VehicleOption, vehicleYears } from "@/lib/vehicles";
import { useVehicleStore } from "@/stores/vehicle-store";

/** "Add vehicle": model, then year (optional), as in the Find parts finder. */
export function AddVehicleForm({ vehicles, action }: { readonly vehicles: readonly VehicleOption[]; readonly action: (input: unknown) => Promise<ActionResult> }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(garageVehicleSchema, action, { vehicle: "", year: "" }, { resetOnSuccess: true });
  const slug = form.watch("vehicle");
  const year = form.watch("year") ?? "";
  const chosen = vehicles.find((vehicle) => vehicle.slug === slug);
  const { errors } = form.formState;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Model"
          placeholder="Choose a model"
          options={vehicles.map((vehicle) => ({ value: vehicle.slug, label: `${vehicle.make} ${vehicle.model}` }))}
          value={slug}
          error={errors.vehicle?.message}
          onChange={(value) => {
            form.setValue("vehicle", value, { shouldValidate: form.formState.isSubmitted });
            form.setValue("year", "");
          }}
        />
        <Select
          label="Year"
          placeholder="Any year"
          disabled={!chosen}
          options={[{ value: "", label: "Any year" }, ...(chosen ? vehicleYears(chosen).map((y) => ({ value: String(y), label: String(y) })) : [])]}
          value={year}
          error={errors.year?.message}
          onChange={(value) => form.setValue("year", value)}
        />
      </div>
      <ResultMessage result={result} />
      <Button type="submit" disabled={pending} className="self-start">
        <Icon name="plus" size={18} />
        {pending ? "Saving" : "Add to my garage"}
      </Button>
    </form>
  );
}

/** "Shop parts": selects the vehicle for Find parts (so the shop filters to it), then opens its parts page. */
export function ShopForVehicle({ vehicle, year, href }: { readonly vehicle: VehicleOption; readonly year: number | null; readonly href: string }): ReactElement {
  const select = useVehicleStore((state) => state.select);
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        select({ slug: vehicle.slug, make: vehicle.make, model: vehicle.model, year: year ?? undefined });
        router.push(href);
      }}
      className="flex shrink-0 items-center gap-1 text-body-s font-bold text-red-600 hover:text-red-700"
    >
      Shop parts
      <Icon name="arrowRight" size={16} />
    </button>
  );
}
