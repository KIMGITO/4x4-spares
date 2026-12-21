"use client";

import Image from "next/image";
import { type ReactElement, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export interface GalleryImage {
  readonly url: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

const arrowClass =
  "absolute top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-sm border border-gray-200 bg-white text-black-900 transition-colors duration-150 hover:border-black-900 md:flex";

/**
 * Every photo in one sideways-scrolling strip: swipe on phones, arrows on desktop (screen 3, D-79).
 * No tags on the photos and no dot indicators (CLAUDE.md section 5); a plain "2 of 5" counter instead.
 */
export function ProductGallery({ images }: { readonly images: readonly GalleryImage[] }): ReactElement {
  const strip = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const many = images.length > 1;

  const go = (index: number): void => {
    const element = strip.current;
    if (!element) return;
    const next = (index + images.length) % images.length;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: next * element.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="relative min-w-0 overflow-hidden rounded-sm border border-gray-200 bg-white">
      <ul
        ref={strip}
        aria-label="Photos"
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        onScroll={(event) => {
          const element = event.currentTarget;
          setCurrent(Math.round(element.scrollLeft / Math.max(1, element.clientWidth)));
        }}
      >
        {images.map((image, index) => (
          <li key={`${image.url}-${index}`} className="relative aspect-square w-full shrink-0 snap-start sm:aspect-4/3">
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-contain p-3 md:p-6"
              priority={index === 0}
              loading={index === 0 ? undefined : "lazy"}
            />
          </li>
        ))}
      </ul>
      {many ? (
        <>
          <button type="button" onClick={() => go(current - 1)} aria-label="Previous photo" className={cn(arrowClass, "left-3")}>
            <Icon name="chevronLeft" size={20} />
          </button>
          <button type="button" onClick={() => go(current + 1)} aria-label="Next photo" className={cn(arrowClass, "right-3")}>
            <Icon name="chevronRight" size={20} />
          </button>
          <p className="absolute right-3 bottom-3 rounded-xs bg-black-900 px-2 py-1 text-label font-semibold text-white" aria-live="polite">
            {current + 1} of {images.length}
          </p>
        </>
      ) : null}
    </div>
  );
}
