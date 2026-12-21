import type { ReactElement } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface StepperProps {
  readonly steps: readonly string[];
  /** Position of the current step, from 0. Earlier steps are done. */
  readonly current: number;
}

const MARK_CLASS = {
  done: "bg-green-700 text-white",
  current: "bg-red-600 text-white",
  next: "bg-gray-200 text-gray-500",
} as const;

function stateOf(index: number, current: number): keyof typeof MARK_CLASS {
  if (index < current) return "done";
  return index === current ? "current" : "next";
}

/** Numbered steps with the finished ones ticked: Cart, Delivery & shipping, Payment, Confirm (screen 12). Phones show only the current name. */
export function Stepper({ steps, current }: StepperProps): ReactElement {
  return (
    <ol aria-label="Checkout steps" className="flex items-center justify-center gap-2 py-6 md:gap-3.5">
      {steps.map((step, index) => {
        const state = stateOf(index, current);
        return (
          <li key={step} aria-current={state === "current" ? "step" : undefined} className="flex items-center gap-2 md:gap-3.5">
            {index > 0 ? <span aria-hidden className="h-0.5 w-4 bg-gray-300 md:w-16" /> : null}
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-body font-bold", MARK_CLASS[state])}>
              {state === "done" ? <Icon name="tick" size={18} strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn("text-body-s font-bold whitespace-nowrap md:text-body", state === "next" && "text-gray-500", state !== "current" && "sr-only md:not-sr-only")}>
              {step}
              {state === "done" ? <span className="sr-only"> (done)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
