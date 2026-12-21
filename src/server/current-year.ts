import { cacheLife } from "next/cache";

/** This year, for copyright lines. Cached so it does not make the page dynamic; refreshed daily. */
export async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
