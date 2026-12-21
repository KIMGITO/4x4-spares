"use client";

import Image from "next/image";
import { type ReactElement, type ReactNode, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export interface GalleryImage {
  readonly url: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

const arrowClass =
  "absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-sm border border-gray-200 bg-white text-black-900 transition-colors duration-150 hover:border-black-900";

/**
 * Main photo with a row of thumbnails underneath, on phones too (screen 3, D-70). Arrows step through
 * the photos (no dot indicators, CLAUDE.md section 5); the thumbnail row scrolls sideways when it is long.
 */
export function ProductGallery({ images, badge }: { readonly images: readonly GalleryImage[]; readonly badge?: ReactNode }): ReactElement {
  const [current, setCurrent] = useState(0);
  const main = images[current] ?? images[0];
  const many = images.length > 1;
  const step = (delta: number): void => setCurrent((index) => (index + delta + images.length) % images.length);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-md border border-gray-200 bg-white sm:aspect-[4/3]">
        {badge ? <div className="absolute top-4 left-4 z-10">{badge}</div> : null}
        {main ? (
          <Image src={main.url} alt={main.alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-contain p-6 md:p-8" priority={current === 0} />
        ) : null}
        {many ? (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={cn(arrowClass, "left-3")}>
              <Icon name="chevronLeft" size={20} />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className={cn(arrowClass, "right-3")}>
              <Icon name="chevronRight" size={20} />
            </button>
            <p className="absolute right-3 bottom-3 rounded-xs bg-black-900 px-2 py-1 text-label font-semibold text-white" aria-live="polite">
              {current + 1} of {images.length}
            </p>
          </>
        ) : null}
      </div>
      {many ? (
        <ul className="flex snap-x gap-2 overflow-x-auto md:gap-3" aria-label="Photos">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === current}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-sm border-2 bg-white md:size-20",
                  index === current ? "border-red-600" : "border-gray-200 hover:border-gray-500",
                )}
              >
                <Image src={image.url} alt="" fill sizes="80px" className="object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
