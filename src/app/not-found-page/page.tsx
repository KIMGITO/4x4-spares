import { notFound } from "next/navigation";

/**
 * Target of the proxy rewrite for unknown countries. notFound() runs while this static page is
 * prerendered, so the response keeps a real 404 status (see src/proxy.ts).
 */
export default function NotFoundRoute(): never {
  notFound();
}
