import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Page title in My account: "My orders" + "Track deliveries and download invoices" (screen 11). */
export function AccountHeading({ title, lead, action }: { readonly title: string; readonly lead?: string; readonly action?: ReactNode }): ReactElement {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-h2 font-extrabold md:text-h1">{title}</h1>
        {lead ? <p className="mt-1 text-body-s text-gray-500 md:text-body">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** White card with a heading inside (My garage, Login & security on screen 11). */
export function AccountCard({ title, action, children, className }: { readonly title: string; readonly action?: ReactNode; readonly children: ReactNode; readonly className?: string }): ReactElement {
  return (
    <section className={cn("rounded-md border border-gray-200 bg-white p-5 md:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-h3 font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Nothing here yet: icon, line and the next step. */
export function EmptyState({ title, children, action }: { readonly title: string; readonly children: ReactNode; readonly action?: ReactNode }): ReactElement {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-gray-200 bg-white px-6 py-12 text-center">
      <p className="font-display text-h3 font-bold">{title}</p>
      <p className="max-w-md text-body-s text-gray-500">{children}</p>
      {action}
    </div>
  );
}
