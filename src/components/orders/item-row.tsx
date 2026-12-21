import Image from "next/image";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ItemRowProps {
  readonly name: string;
  readonly imageUrl: string;
  /** Product page; left out where the row should not link away. */
  readonly href?: string;
  /** "Qty 1, ships from Dubai". */
  readonly detail?: ReactNode;
  /** Price, or the cart's quantity controls. */
  readonly trailing?: ReactNode;
  readonly size?: "sm" | "md";
  readonly className?: string;
}

const PHOTO = { sm: { className: "size-14", px: 56 }, md: { className: "size-20", px: 80 } } as const;

/** Photo, name and detail of one item: cart, order summary, quote, tracking (screens 4, 12, 13, 14). */
export function ItemRow({ name, imageUrl, href, detail, trailing, size = "sm", className }: ItemRowProps): ReactElement {
  const photo = PHOTO[size];
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className={cn("flex shrink-0 items-center justify-center rounded-sm border border-gray-200 bg-white p-1", photo.className)}>
        <Image src={imageUrl} alt="" width={photo.px} height={photo.px} className="size-full object-contain" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("line-clamp-2 font-semibold", size === "md" ? "text-body" : "text-body-s")}>
          {href ? (
            <Link href={href} className="hover:text-red-600">
              {name}
            </Link>
          ) : (
            name
          )}
        </p>
        {detail ? <div className="text-label text-gray-500">{detail}</div> : null}
      </div>
      {trailing}
    </div>
  );
}
