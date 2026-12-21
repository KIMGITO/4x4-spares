"use client";

import { type ReactElement, useState } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { ResultMessage, SubmitButton } from "@/components/sign-in/sign-in-forms";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import type { ActionResult } from "@/lib/action-result";
import { addressSchema } from "@/lib/schemas/account";

export interface AddressFormValues {
  readonly label: string;
  readonly recipientName: string;
  readonly phone: string;
  readonly town: string;
  readonly details: string;
  readonly landmark: string;
  readonly isDefault: boolean;
}

export const EMPTY_ADDRESS: AddressFormValues = { label: "Home", recipientName: "", phone: "", town: "", details: "", landmark: "", isDefault: false };

interface AddressFormProps {
  readonly towns: readonly string[];
  readonly initial: AddressFormValues;
  readonly action: (input: unknown) => Promise<ActionResult>;
  readonly submitLabel: string;
  readonly onDone?: () => void;
}

/** Delivery address: who receives it, their phone, the town (from the delivery zones) and directions. */
export function AddressForm({ towns, initial, action, submitLabel, onDone }: AddressFormProps): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(addressSchema, action, initial, {
    resetOnSuccess: true,
    onDone: (outcome) => {
      if (outcome.ok) onDone?.();
    },
  });
  const { errors } = form.formState;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Input label="Address name" placeholder="Home, Office" error={errors.label?.message} {...form.register("label")} />
      <Input label="Who receives it" autoComplete="name" error={errors.recipientName?.message} {...form.register("recipientName")} />
      <Input label="Their phone number" type="tel" autoComplete="tel" placeholder="0712 345 678" error={errors.phone?.message} {...form.register("phone")} />
      <Select
        label="Town"
        placeholder="Choose a town"
        options={towns.map((town) => ({ value: town, label: town }))}
        value={form.watch("town")}
        error={errors.town?.message}
        onChange={(value) => form.setValue("town", value, { shouldValidate: form.formState.isSubmitted })}
      />
      <Input label="Estate, street and house" fieldClassName="sm:col-span-2" error={errors.details?.message} {...form.register("details")} />
      <Input label="Landmark (optional)" fieldClassName="sm:col-span-2" placeholder="Opposite Total petrol station" error={errors.landmark?.message} {...form.register("landmark")} />
      <Checkbox label="Use this address by default" className="sm:col-span-2" {...form.register("isDefault")} />
      <div className="flex flex-col gap-3 sm:col-span-2">
        <ResultMessage result={result} />
        <div className="sm:max-w-60">
          <SubmitButton pending={pending} pendingLabel="Saving">
            {submitLabel}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

/** "Edit" on a saved address opens its form in place. */
export function EditAddress({ towns, initial, action, label }: Omit<AddressFormProps, "submitLabel" | "onDone"> & { readonly label: string }): ReactElement {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button variant="text" size="sm" onClick={() => setOpen(true)} aria-label={`Edit ${label}`}>
        <Icon name="edit" size={16} />
        Edit
      </Button>
    );
  }
  return (
    <div className="mt-4 w-full border-t border-gray-200 pt-4">
      <AddressForm towns={towns} initial={initial} action={action} submitLabel="Save changes" onDone={() => setOpen(false)} />
    </div>
  );
}
