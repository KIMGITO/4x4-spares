import type { Metadata } from "next";

/** Search engines show about this many characters (CLAUDE.md section 8). */
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 155;
const ELLIPSIS = "…";

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - ELLIPSIS.length).trimEnd()}${ELLIPSIS}`;
}

interface PageMetaInput {
  /** Without the " | 4x4 Parts Connect" suffix, which the root layout adds. */
  readonly title: string;
  readonly description: string;
  /** Canonical path, e.g. "/ke/brakes". Filtered URLs point here. */
  readonly path: string;
  readonly image?: { readonly url: string; readonly width: number; readonly height: number; readonly alt: string };
  readonly noindex?: boolean;
}

const STORE_SUFFIX = " | 4x4 Parts Connect";

/** The first title that fits without clipping, longest wording first: "Gearboxes & transmission for 4x4s in Kenya" -> "... for 4x4s". */
export function fittingTitle(first: string, ...shorter: readonly string[]): string {
  return [first, ...shorter].find((title) => title.length <= MAX_TITLE - STORE_SUFFIX.length) ?? shorter.at(-1) ?? first;
}

/** Title, description, canonical, Open Graph and Twitter tags for a public page, within the length limits. */
export function pageMetadata({ title, description, path, image, noindex }: PageMetaInput): Metadata {
  const shortTitle = clip(title, MAX_TITLE - STORE_SUFFIX.length);
  const shortDescription = clip(description, MAX_DESCRIPTION);
  const images = image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt }] : undefined;
  return {
    title: shortTitle,
    description: shortDescription,
    alternates: { canonical: path },
    openGraph: { title: shortTitle, description: shortDescription, url: path, type: "website", siteName: "4x4 Parts Connect", locale: "en_KE", images },
    twitter: { card: image ? "summary_large_image" : "summary", title: shortTitle, description: shortDescription },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
