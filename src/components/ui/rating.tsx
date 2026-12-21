import type { ReactElement } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

const STARS = 5;

export interface RatingSummary {
  /** Average of approved reviews, 1 to 5. */
  readonly average: number;
  /** Number of approved reviews. */
  readonly count: number;
}

interface RatingProps {
  /** Approved reviews only (CLAUDE.md section 3). Missing or zero count renders nothing (D-79). */
  readonly rating?: RatingSummary | null;
  readonly size?: "sm" | "md";
  readonly className?: string;
}

/** Five stars filled to the nearest whole star, then the review count (screen 21). Nothing until there are approved reviews. */
export function Rating({ rating, size = "sm", className }: RatingProps): ReactElement | null {
  if (!rating || rating.count <= 0) return null;
  const { count, average } = rating;
  const filled = Math.round(average);
  const starSize = size === "sm" ? 12 : 16;
  return (
    <p className={cn("flex min-w-0 items-center gap-1.5 whitespace-nowrap", size === "sm" ? "text-label" : "text-body-s", className)}>
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: STARS }, (_, index) => (
          <Icon key={index} name="star" size={starSize} strokeWidth={1.5} className={index < filled ? "fill-amber-500 text-amber-500" : "text-gray-300"} />
        ))}
      </span>
      <span className="truncate text-gray-500">
        <span className="sr-only">Rated {average.toFixed(1)} out of 5, </span>
        <span aria-hidden>{average.toFixed(1)} </span>({count} {count === 1 ? "review" : "reviews"})
      </span>
    </p>
  );
}
