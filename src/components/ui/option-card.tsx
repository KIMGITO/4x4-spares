import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface OptionCardProps {
  /** Radio group name; cards with the same name exclude each other. */
  readonly name: string;
  readonly value: string;
  readonly checked: boolean;
  readonly onSelect: (value: string) => void;
  readonly disabled?: boolean;
  readonly children: ReactNode;
  readonly className?: string;
}

/** Whole-card radio button: shipping methods, addresses, M-Pesa or card (screens 4, 12). */
export function OptionCard({ name, value, checked, onSelect, disabled, children, className }: OptionCardProps): ReactElement {
  return (
    <label
      className={cn(
        "flex min-w-0 cursor-pointer items-center gap-4 rounded-md border p-4 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-red-600",
        checked ? "border-red-600 bg-red-50/40 ring-1 ring-red-600 ring-inset" : "border-gray-200 bg-white hover:border-gray-500",
        disabled && "cursor-default opacity-60 hover:border-gray-200",
        className,
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onSelect(value)} className="size-5 shrink-0 accent-red-600 outline-none" />
      {children}
    </label>
  );
}
