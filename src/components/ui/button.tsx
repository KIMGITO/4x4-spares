import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * One set of button styles for <button> and links (style guide: Buttons).
 * Motion is a hover colour change only.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-sm font-bold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-red-600 text-white hover:bg-red-700",
        secondary: "bg-black-900 text-white hover:bg-black-800",
        outline: "border-[1.5px] border-black-900 bg-white text-black-900 hover:bg-gray-100",
        /** White button on a red or black background. */
        inverse: "bg-white text-red-600 hover:bg-red-50",
        /** WhatsApp is for questions only, never for ordering. */
        whatsapp: "bg-green-500 text-white hover:bg-green-700",
        /** Text link ("View all"). Size padding is removed by the compound variant below. */
        text: "text-red-600 hover:text-red-700",
      },
      size: {
        sm: "h-10 px-4 text-body-s",
        md: "h-11 px-5 text-body-s",
        lg: "h-13 px-6 text-body",
      },
      block: { true: "w-full" },
    },
    compoundVariants: [{ variant: "text", class: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonStyleProps = VariantProps<typeof buttonVariants>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {}

export function Button({ variant, size, block, className, type = "button", ...props }: ButtonProps): ReactElement {
  return <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}

export interface ButtonLinkProps extends ComponentProps<typeof Link>, ButtonStyleProps {}

export function ButtonLink({ variant, size, block, className, ...props }: ButtonLinkProps): ReactElement {
  return <Link className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}
