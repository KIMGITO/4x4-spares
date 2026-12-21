"use client";

import { type ReactElement, useState } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { ResultMessage, SubmitButton } from "@/components/sign-in/sign-in-forms";
import { VerifyCodeForm } from "@/components/sign-in/verify-code-form";
import { Input } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import type { ActionResult } from "@/lib/action-result";
import { passwordSchema, phoneSchema } from "@/lib/schemas/account";

type Action = (input: unknown) => Promise<ActionResult>;

/** Change password (current + new), or set one for accounts made with Google or phone. */
export function PasswordForm({ hasPassword, action }: { readonly hasPassword: boolean; readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(passwordSchema, action, { current: "", password: "", confirm: "" }, { resetOnSuccess: true });
  const { errors } = form.formState;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      {hasPassword ? (
        <PasswordInput label="Current password" autoComplete="current-password" fieldClassName="sm:col-span-2" error={errors.current?.message} {...form.register("current")} />
      ) : null}
      <PasswordInput label="New password" autoComplete="new-password" hint="8 to 64 characters" error={errors.password?.message} {...form.register("password")} />
      <PasswordInput label="Type it again" autoComplete="new-password" error={errors.confirm?.message} {...form.register("confirm")} />
      <div className="flex flex-col gap-3 sm:col-span-2">
        <ResultMessage result={result} />
        <div className="sm:max-w-60">
          <SubmitButton pending={pending} pendingLabel="Saving">
            {hasPassword ? "Change password" : "Set password"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

interface PhoneChangeProps {
  readonly sendCode: Action;
  readonly confirm: Action;
  readonly resend: () => Promise<ActionResult>;
  readonly hasPhone: boolean;
}

/** Add or change the number for SMS sign-in: enter it, then confirm with the code sent to it (D-76). */
export function PhoneChangeForm({ sendCode, confirm, resend, hasPhone }: PhoneChangeProps): ReactElement {
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState<ActionResult | null>(null);
  const { form, onSubmit, pending, result } = useActionForm(phoneSchema, sendCode, { phone: "" }, { onDone: (outcome) => setSent(outcome.ok) });
  if (done) return <ResultMessage result={done} />;
  if (sent) {
    return (
      <div className="flex max-w-md flex-col gap-3">
        <p className="text-body-s text-gray-700">Enter the 6-digit code we sent to {form.getValues("phone")}.</p>
        <VerifyCodeForm
          verify={async (input) => {
            const outcome = await confirm(input);
            if (outcome.ok) setDone(outcome);
            return outcome;
          }}
          resend={resend}
        />
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-md flex-col gap-3">
      <Input label={hasPhone ? "New phone number" : "Phone number"} type="tel" autoComplete="tel" placeholder="0712 345 678" error={form.formState.errors.phone?.message} {...form.register("phone")} />
      <ResultMessage result={result} />
      <div className="sm:max-w-60">
        <SubmitButton pending={pending} pendingLabel="Sending code">
          Send code
        </SubmitButton>
      </div>
    </form>
  );
}
