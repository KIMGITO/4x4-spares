import type { ReactElement } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/layout";
import { StatusTag } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import { STATUS_TAGS } from "@/lib/orders/order-status-view";
import { type OrderStatus, orderNumber, shipmentSteps } from "@/lib/orders/status";
import { ItemRow } from "./item-row";

export interface OrderCardData {
  readonly seq: number;
  readonly status: OrderStatus;
  readonly shipsFromDubai: boolean;
  readonly totalMinor: number;
  /** "12 Dec 2026". */
  readonly placed: string;
  readonly lines: readonly { readonly name: string; readonly imageUrl: string | null; readonly quantity: number }[];
}

interface OrderCardProps {
  readonly order: OrderCardData;
  readonly href: string;
  readonly action: { readonly label: string; readonly href: string } | null;
}

/** One order on My orders (screen 11): status, total, four-step progress and what to do next. */
export function OrderCard({ order, href, action }: OrderCardProps): ReactElement {
  const { seq, status, shipsFromDubai, totalMinor, placed, lines } = order;
  const tag = STATUS_TAGS[status];
  const count = lines.reduce((total, { quantity }) => total + quantity, 0);
  const [first, ...others] = lines;
  const started = shipmentSteps(shipsFromDubai).includes(status);
  return (
    <Card className="p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-body font-bold">Order {orderNumber(seq)}</h2>
          <p className="text-label text-gray-500">
            {placed}, {count} {count === 1 ? "item" : "items"}
          </p>
        </div>
        <p className="flex items-center gap-3">
          <StatusTag tone={tag.tone}>{tag.label}</StatusTag>
          {totalMinor > 0 ? <span className="font-display text-price font-extrabold whitespace-nowrap">{formatMoney(totalMinor)}</span> : null}
        </p>
      </div>
      <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          {first ? <ItemRow name={first.name} imageUrl={first.imageUrl ?? "/brand/logo-colour.webp"} detail={others.length > 0 ? `and ${others.length} more` : undefined} /> : null}
          {started ? <ProgressRow status={status} shipsFromDubai={shipsFromDubai} /> : null}
        </div>
        <div className="flex gap-2 md:w-32 md:flex-col">
          {action ? (
            <ButtonLink href={action.href} size="sm" block>
              {action.label}
            </ButtonLink>
          ) : null}
          <ButtonLink href={href} size="sm" variant={action ? "outline" : "secondary"} block>
            {started ? "Track order" : "View order"}
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}

/** Short version of the timeline; the order page shows every step. */
function ProgressRow({ status, shipsFromDubai }: Pick<OrderCardData, "status" | "shipsFromDubai">): ReactElement {
  const path = shipmentSteps(shipsFromDubai);
  const position = path.indexOf(status);
  const steps: readonly (readonly [string, OrderStatus])[] = [["Paid", "paid"], ...(shipsFromDubai ? ([["Packed", "packed"], ["In transit", "shipped"]] as const) : ([["On the way", "out_for_delivery"]] as const)), ["Delivered", "delivered"]];
  return (
    <ol className="mt-4 flex">
      {steps.map(([label, step], index) => {
        const done = path.indexOf(step) <= position;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center gap-1.5 text-center">
            {index > 0 ? <span aria-hidden className={cn("absolute top-3 right-1/2 mr-4 h-0.5 w-[calc(100%-2rem)]", done ? "bg-red-600" : "bg-gray-200")} /> : null}
            <span className={cn("flex size-6 items-center justify-center rounded-full", done ? "bg-red-600 text-white" : "bg-gray-200")}>{done ? <Icon name="tick" size={14} strokeWidth={3} /> : null}</span>
            <span className={cn("text-label font-semibold", !done && "text-gray-500")}>
              {label}
              {done ? <span className="sr-only"> (done)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
