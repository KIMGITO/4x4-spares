"use client";

import type { ReactElement } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface QuantityStepperProps {
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly min?: number;
  readonly max: number;
  /** e.g. "Quantity of Front Brake Pads". */
  readonly label: string;
  readonly className?: string;
}

/** − 1 + control (product page, cart). */
export function QuantityStepper({ value, onChange, min = 1, max, label, className }: QuantityStepperProps): ReactElement {
  const buttonClass = "flex size-11 items-center justify-center text-black-900 hover:bg-gray-100 disabled:text-gray-300 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={label} className={cn("inline-flex h-12 items-center rounded-sm border border-gray-300 bg-white", className)}>
      <button type="button" className={buttonClass} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="One less">
        <Icon name="minus" size={18} />
      </button>
      <output aria-live="polite" className="w-10 text-center text-body font-bold">
        {value}
      </output>
      <button type="button" className={buttonClass} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="One more">
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}
