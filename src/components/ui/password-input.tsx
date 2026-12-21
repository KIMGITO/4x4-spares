"use client";

import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";
import { controlClass } from "./control";
import { Field, type InputProps } from "./form";
import { Icon } from "./icon";

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** Link on the label row, e.g. "Forgot password?" (screen 8). */
  readonly labelAction?: ReactNode;
}

/** Password with a show/hide button (screen 8). */
export function PasswordInput({ label, hint, error, fieldClassName, className, labelAction, ...props }: PasswordInputProps): ReactElement {
  const [shown, setShown] = useState(false);
  return (
    <div className={cn("relative", fieldClassName)}>
      {labelAction ? <div className="absolute top-0 right-0 text-label font-bold">{labelAction}</div> : null}
      <Field label={label} hint={hint} error={error}>
        {({ id, describedBy, invalid }) => (
          <div className="relative">
            <input
              id={id}
              type={shown ? "text" : "password"}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={cn(controlClass, "h-11 pr-11", className)}
              {...props}
            />
            <button
              type="button"
              onClick={() => setShown((value) => !value)}
              aria-label={shown ? "Hide password" : "Show password"}
              aria-pressed={shown}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-500 hover:text-black-900"
            >
              <Icon name={shown ? "eyeOff" : "eye"} size={18} />
            </button>
          </div>
        )}
      </Field>
    </div>
  );
}
