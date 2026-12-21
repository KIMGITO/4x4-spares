"use client";

import Link from "next/link";
import type { ReactElement } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { FormAlert } from "@/components/ui/notice";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/lib/action-result";
import { forgotPasswordSchema, phoneSchema, resetPasswordSchema, signInSchema, signUpSchema } from "@/lib/schemas/account";

type Action = (input: unknown) => Promise<ActionResult>;

/** Message under a form: the server's error, or what happens next. */
export function ResultMessage({ result }: { readonly result: ActionResult | null }): ReactElement | null {
  if (!result) return null;
  if (!result.ok) return <FormAlert tone="error">{result.error}</FormAlert>;
  return result.message ? <FormAlert tone="success">{result.message}</FormAlert> : null;
}

/** Primary submit button; shows a spinner and stays one line while the server works. */
export function SubmitButton({ pending, children, pendingLabel }: { readonly pending: boolean; readonly children: string; readonly pendingLabel: string }): ReactElement {
  return (
    <Button type="submit" size="lg" block disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <Spinner />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function EmailSignInForm({ action, forgotHref }: { readonly action: Action; readonly forgotHref: string }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(signInSchema, action, { email: "", password: "" });
  const { errors } = form.formState;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...form.register("email")} />
      <PasswordInput
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        labelAction={
          <Link href={forgotHref} className="text-red-600 hover:text-red-700">
            Forgot password?
          </Link>
        }
        {...form.register("password")}
      />
      <ResultMessage result={result} />
      <SubmitButton pending={pending} pendingLabel="Signing in">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function CreateAccountForm({ action }: { readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(signUpSchema, action, { name: "", email: "", password: "" });
  const { errors } = form.formState;
  if (result?.ok) return <ResultMessage result={result} />;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Full name" autoComplete="name" error={errors.name?.message} {...form.register("name")} />
      <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...form.register("email")} />
      <PasswordInput label="Password" autoComplete="new-password" hint="8 to 64 characters" error={errors.password?.message} {...form.register("password")} />
      <ResultMessage result={result} />
      <SubmitButton pending={pending} pendingLabel="Creating account">
        Create account
      </SubmitButton>
    </form>
  );
}

export function PhoneForm({ action }: { readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(phoneSchema, action, { phone: "" });
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Input
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0712 345 678"
        hint="Kenyan mobile number. We send a 6-digit code by SMS."
        error={form.formState.errors.phone?.message}
        {...form.register("phone")}
      />
      <ResultMessage result={result} />
      <SubmitButton pending={pending} pendingLabel="Sending code">
        Send code
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm({ action }: { readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(forgotPasswordSchema, action, { email: "" });
  if (result?.ok) return <ResultMessage result={result} />;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={form.formState.errors.email?.message} {...form.register("email")} />
      <ResultMessage result={result} />
      <SubmitButton pending={pending} pendingLabel="Sending link">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ action }: { readonly action: Action }): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(resetPasswordSchema, action, { password: "", confirm: "" });
  const { errors } = form.formState;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <PasswordInput label="New password" autoComplete="new-password" hint="8 to 64 characters" error={errors.password?.message} {...form.register("password")} />
      <PasswordInput label="Type it again" autoComplete="new-password" error={errors.confirm?.message} {...form.register("confirm")} />
      <ResultMessage result={result} />
      <SubmitButton pending={pending} pendingLabel="Saving">
        Save new password
      </SubmitButton>
    </form>
  );
}
