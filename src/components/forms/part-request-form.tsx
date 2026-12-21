"use client";

import { type ReactElement, useState } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { ResultMessage, SubmitButton } from "@/components/sign-in/sign-in-forms";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { type ActionResult, fail } from "@/lib/action-result";
import { partRequestSchema, type PartRequestValues, photoProblem } from "@/lib/schemas/part-request";
import { PhotoUpload } from "./photo-upload";
import { Turnstile } from "./turnstile";

interface PartRequestFormProps {
  readonly country: string;
  readonly towns: readonly string[];
  /** Null while developing without Turnstile keys. */
  readonly turnstileKey: string | null;
  /** Hours from Store settings; the line is hidden until the owner sets them. */
  readonly replyHours: number | null;
}

const EMPTY = { make: "", model: "", year: "", chassis: "", engine: "", partName: "", partNumber: "", notes: "", contactName: "", phone: "", town: "" };

async function send(country: string, values: PartRequestValues, photos: readonly File[], token: string): Promise<ActionResult> {
  const body = new FormData();
  Object.entries(values).forEach(([field, value]) => body.append(field, value ?? ""));
  photos.forEach((photo) => body.append("photos", photo));
  body.append("country", country);
  body.append("turnstile", token);
  try {
    const response = await fetch("/api/part-requests", { method: "POST", body });
    return (await response.json()) as ActionResult;
  } catch {
    return fail("Your request was not sent. Check your connection and try again.");
  }
}

/** Request a part (screen 5): vehicle, part, contact. */
export function PartRequestForm({ country, towns, turnstileKey, replyHours }: PartRequestFormProps): ReactElement {
  const [photos, setPhotos] = useState<readonly File[]>([]);
  const [token, setToken] = useState("");
  const photoError = photoProblem(photos);
  const { form, onSubmit, pending, result } = useActionForm(
    partRequestSchema,
    (values) => {
      if (photoError) return Promise.resolve(fail(photoError));
      if (turnstileKey && !token) return Promise.resolve(fail("Wait for the security check to finish, then send again."));
      return send(country, values, photos, token);
    },
    EMPTY,
  );
  const { errors } = form.formState;

  if (result?.ok) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-5">
        <Icon name="check" size={22} className="mt-0.5 text-green-700" />
        <div>
          <p className="text-body font-bold">We have your request</p>
          <p className="mt-1 text-body-s text-gray-700">We check your vehicle, find the part and reply with the price, photos and delivery time. You pay on our website only if you want the part.</p>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <fieldset className="grid gap-4 sm:grid-cols-6">
        <Legend>1. Your vehicle</Legend>
        <Input label="Make" required placeholder="e.g. Toyota" fieldClassName="sm:col-span-2" error={errors.make?.message} {...form.register("make")} />
        <Input label="Model" required placeholder="e.g. Land Cruiser Prado" fieldClassName="sm:col-span-2" error={errors.model?.message} {...form.register("model")} />
        <Input label="Year" required inputMode="numeric" placeholder="e.g. 2016" fieldClassName="sm:col-span-2" error={errors.year?.message} {...form.register("year")} />
        <Input label="Chassis / VIN number (optional)" placeholder="e.g. GRJ150-0012345" fieldClassName="sm:col-span-3" error={errors.chassis?.message} {...form.register("chassis")} />
        <Input label="Engine (optional)" placeholder="e.g. 1KD-FTV" fieldClassName="sm:col-span-3" error={errors.engine?.message} {...form.register("engine")} />
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <Legend>2. The part</Legend>
        <Input label="Part name" required placeholder="e.g. Front shock absorbers" fieldClassName="sm:col-span-2" error={errors.partName?.message} {...form.register("partName")} />
        <Input label="Part number (optional)" error={errors.partNumber?.message} {...form.register("partNumber")} />
        <Textarea label="Notes (optional)" placeholder="Quantity, side (left/right), anything else" fieldClassName="sm:col-span-3" error={errors.notes?.message} {...form.register("notes")} />
        <div className="sm:col-span-3">
          <PhotoUpload label="Upload photos of the old part or logbook" files={photos} onChange={setPhotos} error={photoError} />
        </div>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <Legend>3. Contact &amp; delivery</Legend>
        <Input label="Full name" required autoComplete="name" error={errors.contactName?.message} {...form.register("contactName")} />
        <Input label="WhatsApp number" required type="tel" autoComplete="tel" placeholder="0712 345 678" error={errors.phone?.message} {...form.register("phone")} />
        <Select
          label="Town"
          placeholder="Choose a town"
          options={towns.map((town) => ({ value: town, label: town }))}
          value={form.watch("town")}
          error={errors.town?.message}
          onChange={(town) => form.setValue("town", town, { shouldValidate: form.formState.isSubmitted })}
        />
      </fieldset>
      {turnstileKey ? <Turnstile siteKey={turnstileKey} onToken={setToken} /> : null}
      <ResultMessage result={result} />
      <div className="flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-s text-gray-500">{replyHours ? `We usually reply within ${replyHours} hours.` : ""}</p>
        <div className="sm:w-52">
          <SubmitButton pending={pending} pendingLabel="Sending">
            Send request
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

function Legend({ children }: { readonly children: React.ReactNode }): ReactElement {
  return <legend className="mb-3 font-display text-h3 font-bold">{children}</legend>;
}
