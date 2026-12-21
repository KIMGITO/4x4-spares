import type { HTMLAttributes, ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Filter chip: the only pill shape in the app (CLAUDE.md section 4). Small and never wrapping (D-79);
 * a row of chips scrolls sideways (ChipRow) instead of breaking onto a second line.
 */
export function chipClass(active = false): string {
  return cn(
    "inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 text-label font-semibold transition-colors duration-150",
    active ? "border-black-900 bg-black-900 text-white" : "border-gray-300 bg-white text-black-900 hover:border-black-900",
  );
}

/** Applied filter that is removed by a tap: a taller target, tinted, with the cross in its own circle (D-91). */
export const removableChipClass = cn(chipClass(), "group h-9 gap-1.5 bg-gray-100 pr-1.5 hover:bg-white active:bg-gray-200 aria-busy:opacity-60");

/** One line of chips that scrolls sideways on narrow screens. Items should be <li>. */
export function ChipRow({ className, ...props }: HTMLAttributes<HTMLUListElement>): ReactElement {
  return <ul className={cn("flex min-w-0 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain", className)} {...props} />;
}
