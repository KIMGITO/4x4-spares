import type { DateRange, IsoDate } from "../pricing/calendar";

/** A calendar date as Postgres stores it. */
function toDbDate(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function arrivalColumns(arrival: DateRange): { readonly arrivesFrom: Date; readonly arrivesTo: Date } {
  return { arrivesFrom: toDbDate(arrival.from), arrivesTo: toDbDate(arrival.to) };
}
