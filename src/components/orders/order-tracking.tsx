import type { ReactElement, ReactNode } from "react";
import { CheckoutColumns, Panel } from "@/components/checkout/checkout-parts";
import { Icon } from "@/components/ui/icon";
import { StatusTag } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import type { TimelineStep, TrackingView } from "@/lib/orders/tracking-view";
import { OrderItems } from "./order-items";

interface OrderTrackingProps {
  readonly tracking: TrackingView;
  /** Pay button or quote link, under the headline. */
  readonly action?: ReactNode;
  /** Under the timeline: charges and address in My account. */
  readonly main?: ReactNode;
  /** Under the shipping details: copy link, updates, help. */
  readonly side?: ReactNode;
}

/** Order tracking (screen 14). The public link and My orders both use it; only My orders adds personal details around it. */
export function OrderTracking({ tracking, action, main, side }: OrderTrackingProps): ReactElement {
  return (
    <CheckoutColumns
      main={
        <>
          <Hero tracking={tracking} action={action} />
          <Panel title="Shipment progress">
            <OrderTimeline steps={tracking.steps} />
          </Panel>
          {main}
        </>
      }
      side={
        <>
          <Panel title="Shipping details">
            <DetailList rows={tracking.details} />
          </Panel>
          <Panel title="In this order">
            <OrderItems items={tracking.items} />
          </Panel>
          {side}
        </>
      }
    />
  );
}

export function DetailList({ rows }: { readonly rows: readonly { readonly label: string; readonly value: string }[] }): ReactElement {
  return (
    <dl className="divide-y divide-gray-200">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 py-2 text-body-s">
          <dt className="shrink-0 text-gray-500">{label}</dt>
          <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Hero({ tracking, action }: Pick<OrderTrackingProps, "tracking" | "action">): ReactElement {
  const { number, firstName, headline, line, delayReason, routePercent, bySea } = tracking;
  return (
    <section className="rounded-md bg-black-950 p-5 text-white md:p-8">
      <p className="text-overline font-bold text-white uppercase">Order {number}</p>
      <h1 className="mt-2 font-display text-h2 font-extrabold md:text-h1">{headline}</h1>
      <p className="mt-1 text-body text-gray-450">
        {firstName ? `Hi ${firstName}. ` : ""}
        {line}
      </p>
      {delayReason ? <p className="mt-2 text-body-s text-white">New date: {delayReason}</p> : null}
      {routePercent === undefined ? null : <RouteBar percent={routePercent} bySea={bySea} />}
      {action ? <div className="mt-5">{action}</div> : null}
    </section>
  );
}

function RouteBar({ percent, bySea }: { readonly percent: number; readonly bySea: boolean }): ReactElement {
  return (
    <div className="mt-5 flex items-center gap-4" role="img" aria-label={`${percent}% of the way from Dubai to Kenya`}>
      <Place code="DXB" name="Dubai" />
      <span className="relative h-1.5 flex-1 rounded-xs bg-black-800">
        <span className="absolute inset-y-0 left-0 rounded-xs bg-red-600" style={{ width: `${percent}%` }} />
        <span className="absolute top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600" style={{ left: `${percent}%` }}>
          <Icon name={bySea ? "ship" : "plane"} size={14} />
        </span>
      </span>
      <Place code={bySea ? "MBA" : "NBO"} name={bySea ? "Mombasa" : "Nairobi"} />
    </div>
  );
}

function Place({ code, name }: { readonly code: string; readonly name: string }): ReactElement {
  return (
    <span className="shrink-0">
      <span className="block font-display text-price font-bold">{code}</span>
      <span className="block text-label text-gray-400">{name}</span>
    </span>
  );
}

const MARK: Readonly<Record<TimelineStep["state"], string>> = {
  done: "bg-black-900 text-white",
  current: "bg-red-600 text-white",
  next: "border-2 border-dashed border-gray-300 bg-white text-gray-400",
};

/** Order placed to Delivered, one row per step, with its date or estimate. */
export function OrderTimeline({ steps }: { readonly steps: readonly TimelineStep[] }): ReactElement {
  return (
    <ol>
      {steps.map((step, index) => (
        <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
          {index < steps.length - 1 ? <span aria-hidden className={cn("absolute top-10 bottom-0 left-[19px] w-0.5", steps[index + 1]?.state === "next" ? "bg-gray-200" : "bg-black-900")} /> : null}
          <span className={cn("relative flex size-10 shrink-0 items-center justify-center rounded-full", MARK[step.state])}>
            <Icon name={step.icon} size={18} />
          </span>
          <div className="min-w-0">
            <p className={cn("flex flex-wrap items-center gap-2 text-body font-bold", step.state === "next" && "text-gray-500")}>
              {step.label}
              {step.state === "current" ? <StatusTag tone="red">In progress</StatusTag> : null}
              {step.state === "done" ? <span className="sr-only">(done)</span> : null}
            </p>
            {step.date || step.detail ? <p className="text-body-s text-gray-500">{[step.date, step.detail].filter(Boolean).join(", ")}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
