"use client";

import Image from "next/image";
import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";

export interface GalleryImage {
  readonly url: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

/** Main photo with thumbnails underneath (screen 3). The first photo loads first; thumbnails switch it. */
export function ProductGallery({ images, badge }: { readonly images: readonly GalleryImage[]; readonly badge?: ReactNode }): ReactElement {
  const [current, setCurrent] = useState(0);
  const main = images[current] ?? images[0];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-gray-200 bg-white">
        {badge ? <div className="absolute top-4 left-4 z-10">{badge}</div> : null}
        {main ? (
          <Image src={main.url} alt={main.alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-contain p-8" priority={current === 0} />
        ) : null}
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-3" aria-label="Photos">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === current}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-sm border-2 bg-white",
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
