import Image from "next/image";
import type { ReactElement, ReactNode } from "react";

interface ListingBannerProps {
  readonly title: string;
  readonly children?: ReactNode;
}

/** Dark banner with the page H1 over the engine-bay photo (screen 2). */
export function ListingBanner({ title, children }: ListingBannerProps): ReactElement {
  return (
    <div className="relative overflow-hidden rounded-md bg-black-950 px-6 py-6 text-white md:px-8 md:py-7">
      <Image src="/sample/engine-bay.webp" alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-right opacity-40" priority />
      <div className="relative">
        <h1 className="font-display text-h2 font-extrabold md:text-h1">{title}</h1>
        {children ? <p className="mt-2 text-body text-gray-200">{children}</p> : null}
      </div>
    </div>
  );
}
