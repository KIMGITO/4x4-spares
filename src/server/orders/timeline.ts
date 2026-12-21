import { z } from "zod";
import type { TimelineStep } from "@/lib/orders/tracking-view";
import { type OrderStatus, shipmentSteps } from "@/lib/orders/status";
import { addWorkingDays, type DateRange, formatDateRange, type IsoDate, todayIn, type WorkingCalendar } from "../pricing/calendar";
import type { DaySpan } from "../pricing/rules";
import { arrivalRange } from "./order-data";

/** The parts of an order the timeline needs. */
export interface TimelineOrder {
  readonly status: OrderStatus;
  readonly shipsFromDubai: boolean;
  readonly isPickup: boolean;
  readonly methodCode: string | null;
  readonly legs: unknown;
  readonly arrivesFrom: Date | null;
  readonly arrivesTo: Date | null;
  readonly events: readonly { readonly toStatus: OrderStatus; readonly at: Date }[];
  readonly shipment: { readonly carrier: string | null; readonly trackingNumber: string | null } | null;
}

export interface TimelineContext {
  readonly timeZone: string;
  readonly calendar: WorkingCalendar;
  readonly today: IsoDate;
}

export interface Timeline {
  readonly steps: readonly TimelineStep[];
  readonly arrival: DateRange | null;
}

const legsSchema = z.array(z.object({ key: z.enum(["dispatch", "transit", "clearing", "local"]), days: z.object({ min: z.number(), max: z.number() }) }));

/** The leg that has to finish before a step is reached; steps without one follow the step before them straight away. */
const LEG_BEFORE: Partial<Record<OrderStatus, "dispatch" | "transit" | "clearing" | "local">> = { packed: "dispatch", arrived: "transit", cleared: "clearing", delivered: "local" };
const NO_DAYS: DaySpan = { min: 0, max: 0 };

function wording(status: OrderStatus, order: TimelineOrder): Pick<TimelineStep, "label" | "icon"> {
  const bySea = order.methodCode === "sea_freight";
  const words: Partial<Record<OrderStatus, Pick<TimelineStep, "label" | "icon">>> = {
    paid: { label: "Payment confirmed", icon: "card" },
    packed: { label: "Packed in Dubai", icon: "box" },
    shipped: bySea ? { label: "On a ship to Kenya", icon: "ship" } : { label: "Flying to Nairobi", icon: "plane" },
    arrived: { label: "Arrived in Kenya", icon: "pin" },
    cleared: { label: "Customs cleared", icon: "shieldCheck" },
    out_for_delivery: order.isPickup ? { label: "Ready for pickup", icon: "pin" } : { label: "Out for delivery", icon: "truck" },
    delivered: { label: order.isPickup ? "Collected" : "Delivered", icon: "home" },
  };
  return words[status] ?? { label: status, icon: "box" };
}

function doneText(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(at);
}

const later = (a: IsoDate, b: IsoDate): IsoDate => (a > b ? a : b);

/**
 * Finished steps with their dates, and estimates for the rest, counted from the last finished step
 * (flows.md: "When admin updates a shipment step, the remaining dates are recalculated").
 */
export function buildTimeline(order: TimelineOrder, { timeZone, calendar, today }: TimelineContext): Timeline {
  const path = shipmentSteps(order.shipsFromDubai);
  const position = path.indexOf(order.status);
  const reachedAt = (status: OrderStatus): Date | undefined => order.events.find(({ toStatus }) => toStatus === status)?.at;
  const placedAt = order.events[0]?.at;
  const placed: TimelineStep = { key: "placed", label: "Order placed", icon: "check", state: "done", date: placedAt ? doneText(placedAt, timeZone) : undefined };

  const estimates = position >= 0 ? estimateAhead(order, path.slice(position + 1), reachedAt(order.status), { timeZone, calendar, today }) : new Map<OrderStatus, DateRange>();
  const steps = path.map((status, index): TimelineStep => {
    const base = { key: status, ...wording(status, order), detail: status === "shipped" && index <= position ? carrierText(order) : undefined };
    if (index > position) {
      const range = estimates.get(status);
      return { ...base, state: "next", date: range ? `Estimated ${formatDateRange(range)}` : undefined };
    }
    const at = reachedAt(status);
    const moving = index === position && status !== "paid" && status !== "delivered";
    return { ...base, state: moving ? "current" : "done", date: at ? doneText(at, timeZone) : undefined };
  });
  return { steps: [placed, ...steps], arrival: estimates.get("delivered") ?? (order.status === "delivered" ? null : arrivalRange(order)) };
}

function carrierText({ shipment }: TimelineOrder): string | undefined {
  return [shipment?.carrier, shipment?.trackingNumber].filter(Boolean).join(", ") || undefined;
}

function estimateAhead(order: TimelineOrder, ahead: readonly OrderStatus[], lastDone: Date | undefined, { timeZone, calendar, today }: TimelineContext): Map<OrderStatus, DateRange> {
  const legs = legsSchema.safeParse(order.legs);
  const quoted = arrivalRange(order);
  // Quoted orders have only the dates staff entered.
  if (!legs.success || !lastDone) return new Map(quoted && ahead.includes("delivered") ? [["delivered", quoted]] : []);
  const start = todayIn(timeZone, lastDone);
  const daysOf = (status: OrderStatus): DaySpan => legs.data.find(({ key }) => key === LEG_BEFORE[status])?.days ?? NO_DAYS;
  return new Map(
    ahead.map((status, index) => {
      const spans = ahead.slice(0, index + 1).map(daysOf);
      const total = (end: "min" | "max"): number => spans.reduce((sum, span) => sum + span[end], 0);
      return [status, { from: later(addWorkingDays(start, total("min"), calendar), today), to: later(addWorkingDays(start, total("max"), calendar), today) }];
    }),
  );
}
