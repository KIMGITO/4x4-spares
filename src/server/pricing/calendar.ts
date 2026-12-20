/**
 * Calendar dates for delivery estimates, as ISO strings ("2026-12-29").
 * Plain dates avoid time-zone drift: "today" is taken once in the store's time zone,
 * then all arithmetic happens on UTC midnights.
 */

export type IsoDate = string;

export interface DateRange {
  readonly from: IsoDate;
  readonly to: IsoDate;
}

/** Days that count towards an estimate. Sundays and public holidays are skipped when the admin setting is on. */
export interface WorkingCalendar {
  readonly skipSundaysHolidays: boolean;
  readonly holidays: ReadonlySet<IsoDate>;
}

const MS_PER_DAY = 86_400_000;
const SUNDAY = 0;
const ISO_DATE_LENGTH = 10;

/** Today's date in a time zone, e.g. todayIn("Africa/Nairobi", now) -> "2026-12-20". */
export function todayIn(timeZone: string, now: Date): IsoDate {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function toUtc(iso: IsoDate): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

function nextDay(iso: IsoDate): IsoDate {
  return toIso(new Date(toUtc(iso).getTime() + MS_PER_DAY));
}

export function isWorkingDay(iso: IsoDate, calendar: WorkingCalendar): boolean {
  if (!calendar.skipSundaysHolidays) return true;
  return toUtc(iso).getUTCDay() !== SUNDAY && !calendar.holidays.has(iso);
}

/**
 * The date `days` working days after `start`. A start on a Sunday or holiday first moves to the
 * next working day, so "same day" (0 days) on a Sunday means Monday.
 */
export function addWorkingDays(start: IsoDate, days: number, calendar: WorkingCalendar): IsoDate {
  const begin = firstWorkingDay(start, calendar);
  // Each step moves to the next day and then on to the first working day from there: one working day.
  return days <= 0 ? begin : addWorkingDays(nextDay(begin), days - 1, calendar);
}

/** `date` itself if it is a working day, otherwise the next one. */
function firstWorkingDay(date: IsoDate, calendar: WorkingCalendar): IsoDate {
  return isWorkingDay(date, calendar) ? date : firstWorkingDay(nextDay(date), calendar);
}

const DAY_MONTH = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const YEAR = new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: "UTC" });

/**
 * Customer wording for a range: "2–5 Jan", "29 Dec – 2 Jan", "5 Jan".
 * withYear adds the year: "3–9 Jan 2027", or both years when they differ.
 */
export function formatDateRange(range: DateRange, options: { readonly withYear?: boolean } = {}): string {
  const from = toUtc(range.from);
  const to = toUtc(range.to);
  const fromYear = YEAR.format(from);
  const toYear = YEAR.format(to);
  const yearSuffix = options.withYear ? ` ${toYear}` : "";
  if (range.from === range.to) return `${DAY_MONTH.format(to)}${yearSuffix}`;
  const sameMonth = from.getUTCMonth() === to.getUTCMonth() && fromYear === toYear;
  if (sameMonth) return `${from.getUTCDate()}–${DAY_MONTH.format(to)}${yearSuffix}`;
  const fromText = options.withYear && fromYear !== toYear ? `${DAY_MONTH.format(from)} ${fromYear}` : DAY_MONTH.format(from);
  return `${fromText} – ${DAY_MONTH.format(to)}${yearSuffix}`;
}
