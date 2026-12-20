import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Product badge: solid, uppercase, square-ish (GENUINE, BEST SELLER, IN STOCK, -17%).
 * Style guide: Badges.
 */
export const badgeVariants = cva(
  "inline-flex items-center rounded-xs px-2 py-1 text-tag font-extrabold uppercase tracking-[0.04em] text-white",
  {
    variants: {
      tone: {
        red: "bg-red-600",
        black: "bg-black-900",
        green: "bg-green-700",
        amber: "bg-amber-700",
      },
    },
    defaultVariants: { tone: "black" },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ tone, className, ...props }: BadgeProps): ReactElement {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

/**
 * Status tag: plain text on a flat tinted tag, radius 4px, never a coloured dot
 * (CLAUDE.md section 5). Used for order, payment and stock states.
 */
export const statusTagVariants = cva(
  "inline-flex h-6 items-center whitespace-nowrap rounded-xs px-2 text-label font-bold",
  {
    variants: {
      tone: {
        green: "bg-green-100 text-green-700",
        amber: "bg-amber-100 text-amber-800",
        red: "bg-red-50 text-red-700",
        blue: "bg-blue-100 text-blue-700",
        gray: "bg-gray-100 text-gray-700",
        black: "bg-black-900 text-white",
      },
    },
    defaultVariants: { tone: "gray" },
  },
);

export type StatusTone = NonNullable<VariantProps<typeof statusTagVariants>["tone"]>;

export interface StatusTagProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof statusTagVariants> {}

export function StatusTag({ tone, className, ...props }: StatusTagProps): ReactElement {
  return <span className={cn(statusTagVariants({ tone }), className)} {...props} />;
}
