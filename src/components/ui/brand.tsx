import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { cn } from "@/lib/cn";

/** Logo files are trimmed WebP at 480 × 299 (design/logo is the source). */
// eslint-disable-next-line ts-patterns/no-magic-numbers -- file dimensions are data
const LOGO = { width: 480, height: 299 } as const;

/** The colour logo has a white outline: invisible on white, readable where a phone forces dark mode (D-92). */
const LOGO_FILES = { colour: "/brand/logo-colour-outlined.webp", white: "/brand/logo-white.webp" } as const;

/** Header logo height (desktop design). */
const DEFAULT_LOGO_HEIGHT = 64;
/** Payment logo base height and the white tile's extra height around it. */
const DEFAULT_MARK_SIZE = 18;
const MARK_TILE_PADDING = 12;

interface LogoProps {
  /** Full colour on white, white version on black (style guide: Logo). */
  readonly tone?: "colour" | "white";
  /** Rendered height in px; the style guide's minimum on screen is 40. */
  readonly height?: number;
  readonly href?: string;
  readonly priority?: boolean;
  /** Applied to the link when there is one, otherwise to the image. */
  readonly className?: string;
  readonly storeName: string;
}

export function Logo({ tone = "colour", height = DEFAULT_LOGO_HEIGHT, href, priority, className, storeName }: LogoProps): ReactElement {
  const width = Math.round((LOGO.width / LOGO.height) * height);
  const img = (
    <Image
      src={LOGO_FILES[tone]}
      alt={href ? `${storeName}, home` : storeName}
      width={width}
      height={height}
      priority={priority}
      className={href ? undefined : className}
      style={{ height, width }}
    />
  );
  return href ? (
    <Link href={href} className={cn("inline-flex shrink-0", className)}>
      {img}
    </Link>
  ) : (
    img
  );
}

export type PaymentMark = "mpesa" | "visa" | "mastercard";

export const PAYMENT_MARKS: readonly PaymentMark[] = ["mpesa", "visa", "mastercard"];

/** Name, viewBox ratio and optical size: the files have different padding, so each gets its own scale. */
/* eslint-disable ts-patterns/no-magic-numbers -- SVG viewBox sizes and optical scales are data */
const MARKS: Readonly<Record<PaymentMark, { readonly name: string; readonly ratio: number; readonly scale: number }>> = {
  mpesa: { name: "M-Pesa", ratio: 512 / 273, scale: 1.5 },
  visa: { name: "Visa", ratio: 1000 / 324.68, scale: 0.7 },
  mastercard: { name: "Mastercard", ratio: 999.2 / 776, scale: 1.25 },
};
/* eslint-enable ts-patterns/no-magic-numbers */

interface PaymentLogosProps {
  readonly marks?: readonly PaymentMark[];
  /** Base logo height in px before optical scaling. */
  readonly size?: number;
  /** Border on the white tile; off on black backgrounds. */
  readonly bordered?: boolean;
  readonly className?: string;
}

/** Payment marks, always on white tiles: they are unreadable on black. Paystack only: M-Pesa and card. */
export function PaymentLogos({ marks = PAYMENT_MARKS, size = DEFAULT_MARK_SIZE, bordered = true, className }: PaymentLogosProps): ReactElement {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)} aria-label="Payment methods">
      {marks.map((mark) => {
        const { name, ratio, scale } = MARKS[mark];
        const height = Math.round(size * scale);
        return (
          <li
            key={mark}
            className={cn("flex items-center rounded-sm bg-white px-2", bordered && "border border-gray-200")}
            style={{ height: size + MARK_TILE_PADDING }}
          >
            <Image src={`/payments/${mark}.svg`} alt={name} width={Math.round(height * ratio)} height={height} unoptimized />
          </li>
        );
      })}
    </ul>
  );
}

/** Google "G" for the Continue with Google button; Google's own colours, as their branding rules require. */
export function GoogleMark({ size = DEFAULT_MARK_SIZE }: { readonly size?: number }): ReactElement {
  return <Image src="/brand/google.svg" alt="" width={size} height={size} unoptimized aria-hidden />;
}
