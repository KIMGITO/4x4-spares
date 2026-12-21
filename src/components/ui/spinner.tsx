import type { ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Loading ring for work that has started (a search, a filter change). It turns; it does not pulse
 * or glow (CLAUDE.md section 5). Hidden for people who ask for less motion: the text beside it says what is happening.
 */
export function Spinner({ size = 16, className }: { readonly size?: number; readonly className?: string }): ReactElement {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={cn("inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:hidden", className)}
    />
  );
}
