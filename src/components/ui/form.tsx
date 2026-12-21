"use client";

import {
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import { cn } from "@/lib/cn";
import { controlClass } from "./control";
import { Dropdown, type DropdownProps } from "./dropdown";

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
  /** Id of the visible label, for controls that label themselves with aria-labelledby. */
  readonly labelId: string;
  readonly describedBy?: string;
  readonly invalid: boolean;
}

/** Label, control, then hint or error. Every form control goes through this. */
export function Field({ label, hint, error, className, children }: FieldProps): ReactElement {
  const id = useId();
  const labelId = `${id}-label`;
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {/* Labels stay on one line; a label too long for its field is cut with an ellipsis (D-79). */}
      <label id={labelId} htmlFor={id} className="truncate text-label font-semibold whitespace-nowrap text-gray-700">
        {label}
      </label>
      {children({ id, labelId, describedBy: note ? noteId : undefined, invalid: Boolean(error) })}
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

export interface SelectProps
  extends Omit<DropdownProps, "label" | "labelledBy" | "id" | "describedBy" | "invalid">,
    LabelledProps {}

/** Labelled Dropdown (searchable when it has more than 6 options). Every select in the app uses this or Dropdown. */
export function Select({ label, hint, error, fieldClassName, ...props }: SelectProps): ReactElement {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {({ id, labelId, describedBy, invalid }) => (
        <Dropdown id={id} label={label} labelledBy={labelId} describedBy={describedBy} invalid={invalid} {...props} />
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

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: ReactNode;
  /** Number of results this option gives, shown on the right in filters. */
  readonly count?: number;
}

/** Square red checkbox with a label (filters, consent). The whole row is clickable. */
export function Checkbox({ label, count, className, ...props }: CheckboxProps): ReactElement {
  return (
    <label className={cn("flex min-w-0 cursor-pointer items-center gap-2.5 py-1 text-body-s whitespace-nowrap text-black-900", props.disabled && "cursor-default text-gray-500", className)}>
      <input type="checkbox" className="size-[18px] shrink-0 cursor-pointer rounded-xs accent-red-600" {...props} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count === undefined ? null : <span className="shrink-0 text-label text-gray-500">({count})</span>}
    </label>
  );
}
