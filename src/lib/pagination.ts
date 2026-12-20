export type PageItem = number | "gap";

const FIRST_PAGE = 1;
const SECOND_PAGE = FIRST_PAGE + 1;
/** Pages either side of the current one. */
const NEIGHBOURS = 1;
/** Pages shown between the first and last: the current page and its neighbours. */
const WINDOW = NEIGHBOURS + 1 + NEIGHBOURS;
/** With this many pages or fewer, every page is listed (first + window + last + the two gaps' places). */
const SHOW_ALL_UP_TO = WINDOW + WINDOW + 1;

/**
 * Page links as in the shop design: "1 2 3 4 … 12". Always shows the first and last page,
 * the current page and its neighbours; "…" marks skipped pages.
 */
export function pageList(current: number, count: number): readonly PageItem[] {
  if (count <= SHOW_ALL_UP_TO) return Array.from({ length: count }, (_, index) => index + FIRST_PAGE);
  const start = Math.max(SECOND_PAGE, Math.min(current - NEIGHBOURS, count - WINDOW));
  const end = Math.min(start + WINDOW - 1, count - 1);
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  const leadingGap: readonly PageItem[] = start > SECOND_PAGE ? ["gap"] : [];
  const trailingGap: readonly PageItem[] = end < count - 1 ? ["gap"] : [];
  return [FIRST_PAGE, ...leadingGap, ...middle, ...trailingGap, count];
}
