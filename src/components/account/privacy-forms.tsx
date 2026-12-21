"use client";

import type { ReactElement } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { ResultMessage, SubmitButton } from "@/components/sign-in/sign-in-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/action-result";
import { DELETE_CONFIRMATION, deleteAccountSchema, profileSchema } from "@/lib/schemas/account";

type Action = (input: unknown) => Promise<ActionResult>;

/** Correct my data: the name on the account. */
export function ProfileForm({ name, action }: { readonly name: string; readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(profileSchema, action, { name });
  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-md flex-col gap-3">
      <Input label="Full name" autoComplete="name" error={form.formState.errors.name?.message} {...form.register("name")} />
      <ResultMessage result={result} />
      <div className="sm:max-w-60">
        <SubmitButton pending={pending} pendingLabel="Saving">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** Delete my account, after typing DELETE. */
export function DeleteAccountForm({ action }: { readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(deleteAccountSchema, action, { confirm: "" as typeof DELETE_CONFIRMATION });
  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-md flex-col gap-3">
      <Input label={`Type ${DELETE_CONFIRMATION} to confirm`} autoComplete="off" error={form.formState.errors.confirm?.message} {...form.register("confirm")} />
      <ResultMessage result={result} />
      <Button type="submit" variant="secondary" disabled={pending} className="self-start">
        {pending ? "Deleting" : "Delete my account"}
      </Button>
    </form>
  );
}
