"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { type DefaultValues, type FieldValues, type Path, type UseFormReturn, useForm } from "react-hook-form";
import type { z } from "zod";
import type { ActionResult } from "@/lib/action-result";

interface ActionForm<Input extends FieldValues, Output extends FieldValues> {
  readonly form: UseFormReturn<Input, unknown, Output>;
  /** Pass to <form onSubmit>. */
  readonly onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  readonly pending: boolean;
  /** Last result from the server, for the message under the form. */
  readonly result: ActionResult | null;
}

interface ActionFormOptions {
  /** Empty the form again after a successful save (add address, change password). */
  readonly resetOnSuccess?: boolean;
  /** Runs after every answer from the server. */
  readonly onDone?: (result: ActionResult) => void;
}

/**
 * React Hook Form + the form's shared Zod schema + its server action (CLAUDE.md 6). The browser
 * checks the fields first; the server checks them again and its field errors are shown in place.
 */
export function useActionForm<Input extends FieldValues, Output extends FieldValues>(
  schema: z.ZodType<Output, Input>,
  action: (values: Output) => Promise<ActionResult>,
  defaultValues: DefaultValues<Input>,
  options: ActionFormOptions = {},
): ActionForm<Input, Output> {
  const form = useForm<Input, unknown, Output>({ resolver: zodResolver(schema), defaultValues });
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const onSubmit = form.handleSubmit((values) => {
    setResult(null);
    startTransition(async () => {
      const outcome = await action(values);
      setResult(outcome);
      if (!outcome.ok && outcome.fieldErrors) {
        Object.entries(outcome.fieldErrors).forEach(([field, message]) => form.setError(field as Path<Input>, { message }));
      }
      if (outcome.ok && options.resetOnSuccess) form.reset(defaultValues);
      options.onDone?.(outcome);
    });
  });

  return { form, onSubmit, pending, result };
}
