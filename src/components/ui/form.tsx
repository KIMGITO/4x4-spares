"use client";

import {
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** Shared look for every text control (style guide: Inputs). Error state uses the brand red border. */
const controlClass =
  "w-full rounded-sm border border-gray-300 bg-white px-3 text-body-s text-black-900 placeholder:text-gray-500 transition-colors duration-150 hover:border-gray-500 focus:border-black-900 focus:outline-none aria-invalid:border-red-600 disabled:bg-gray-100";

interface FieldProps {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly className?: string;
  /** Receives the generated ids so the control is labelled and described. */
  readonly children: (ids: FieldIds) => ReactNode;
}

export interface FieldIds {
  readonly id: string;
  readonly describedBy?: string;
  readonly invalid: boolean;
}

/** Label, control, then hint or error. Every form control goes through this. */
export function Field({ label, hint, error, className, children }: FieldProps): ReactElement {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-label font-semibold text-gray-700">
        {label}
      </label>
      {children({ id, describedBy: note ? noteId : undefined, invalid: Boolean(error) })}
      {note ? (
        <p id={noteId} className={cn("text-label", error ? "text-red-600" : "text-gray-500")}>
          {note}
        </p>
      ) : null}
    </div>
  );
}

interface LabelledProps {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly fieldClassName?: string;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, LabelledProps {}

export function Input({ label, hint, error, fieldClassName, className, ...props }: InputProps): ReactElement {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(controlClass, "h-11", className)}
          {...props}
        />
      )}
    </Field>
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, LabelledProps {}

export function Select({ label, hint, error, fieldClassName, className, children, ...props }: SelectProps): ReactElement {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            id={id}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={cn(controlClass, "h-11 appearance-none pr-9", className)}
            {...props}
          >
            {children}
          </select>
          <Icon
            name="chevronDown"
            size={16}
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
          />
        </div>
      )}
    </Field>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, LabelledProps {}

export function Textarea({ label, hint, error, fieldClassName, className, ...props }: TextareaProps): ReactElement {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(controlClass, "min-h-28 py-2.5", className)}
          {...props}
        />
      )}
    </Field>
  );
}

export interface ToggleProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  /** Accessible name, e.g. "Card payments". */
  readonly label: string;
  readonly disabled?: boolean;
}

/** On/off switch (admin settings, cookie categories). */
export function Toggle({ checked, onChange, label, disabled }: ToggleProps): ReactElement {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[22px] w-10 shrink-0 rounded-full transition-colors duration-150 disabled:opacity-50",
        checked ? "bg-red-600" : "bg-gray-300",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-4 rounded-full bg-white transition-[left] duration-150",
          checked ? "left-[21px]" : "left-[3px]",
        )}
      />
    </button>
  );
}
