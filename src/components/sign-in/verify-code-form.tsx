"use client";

import { type ReactElement, useEffect, useState, useTransition } from "react";
import { useActionForm } from "@/components/forms/use-action-form";
import { CodeInput } from "@/components/ui/code-input";
import type { ActionResult } from "@/lib/action-result";
import { codeSchema } from "@/lib/schemas/account";
import { RESEND_AFTER_SECONDS, SMS_CODE_LENGTH } from "@/lib/sign-in";
import { ResultMessage, SubmitButton } from "./sign-in-forms";

const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;
/** Seconds always show two digits: "0:05", not "0:5". */
const SECONDS_DIGITS = 2;

/** 42 -> "0:42". */
function clock(seconds: number): string {
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(seconds % SECONDS_PER_MINUTE).padStart(SECONDS_DIGITS, "0")}`;
}

/** Seconds left before "Resend code" is offered, counting down once a second. */
function useCountdown(start: number): readonly [number, () => void] {
  const [left, setLeft] = useState(start);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((value) => value - 1), MS_PER_SECOND);
    return () => clearTimeout(timer);
  }, [left]);
  return [left, () => setLeft(start)] as const;
}

interface VerifyCodeFormProps {
  readonly verify: (input: unknown) => Promise<ActionResult>;
  readonly resend: () => Promise<ActionResult>;
}

/** Six boxes, Verify & continue, and "Resend in 0:42" (screen 10; C-05, C-06). */
export function VerifyCodeForm({ verify, resend }: VerifyCodeFormProps): ReactElement {
  const { form, onSubmit, pending, result } = useActionForm(codeSchema, verify, { code: "" });
  const [left, restart] = useCountdown(RESEND_AFTER_SECONDS);
  const [resending, startResend] = useTransition();
  const [resendResult, setResendResult] = useState<ActionResult | null>(null);
  const code = form.watch("code");
  const error = form.formState.errors.code?.message;

  const onResend = (): void => {
    setResendResult(null);
    startResend(async () => {
      const outcome = await resend();
      setResendResult(outcome);
      if (outcome.ok) {
        restart();
        form.reset({ code: "" });
      }
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <CodeInput
          value={code}
          onChange={(value) => form.setValue("code", value, { shouldValidate: form.formState.isSubmitted })}
          length={SMS_CODE_LENGTH}
          label={`${SMS_CODE_LENGTH}-digit code`}
          invalid={Boolean(error)}
          describedBy={error ? "code-error" : undefined}
          autoFocus
        />
        {error ? (
          <p id="code-error" className="text-label text-red-600">
            {error}
          </p>
        ) : null}
      </div>
      <p className="text-body-s text-gray-700">
        Didn&apos;t get it?{" "}
        {left > 0 ? (
          <strong className="font-bold text-black-900">Resend in {clock(left)}</strong>
        ) : (
          <button type="button" onClick={onResend} disabled={resending} className="font-bold text-red-600 hover:text-red-700 disabled:opacity-50">
            {resending ? "Sending…" : "Resend code"}
          </button>
        )}
      </p>
      <ResultMessage result={resendResult ?? result} />
      <SubmitButton pending={pending} pendingLabel="Checking code">
        Verify &amp; continue
      </SubmitButton>
    </form>
  );
}
