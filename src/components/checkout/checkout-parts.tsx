import type { ReactElement, ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, Container } from "@/components/ui/layout";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/cn";

const STEPS = ["Cart", "Delivery & shipping", "Payment", "Confirm"] as const;
export type CheckoutStep = (typeof STEPS)[number];

/** Steps on top, content on the left, summary on the right; one column on phones (screens 4, 12). */
export function CheckoutLayout({ step, children }: { readonly step: CheckoutStep; readonly children: ReactNode }): ReactElement {
  return (
    <Container className="pb-12">
      <Stepper steps={STEPS} current={STEPS.indexOf(step)} />
      {children}
    </Container>
  );
}

export function CheckoutColumns({ main, side }: { readonly main: ReactNode; readonly side: ReactNode }): ReactElement {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-6">
      <div className="flex min-w-0 flex-col gap-5">{main}</div>
      <div className="flex min-w-0 flex-col gap-4">{side}</div>
    </div>
  );
}

interface PanelProps {
  readonly title: string;
  readonly action?: ReactNode;
  readonly as?: "h1" | "h2";
  readonly children: ReactNode;
  readonly className?: string;
}

/** White card with a Saira heading: "Deliver to", "Shipping from Dubai", "Order summary". */
export function Panel({ title, action, as: Tag = "h2", children, className }: PanelProps): ReactElement {
  return (
    <Card className={cn("p-4 md:p-6", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Tag className="font-display text-h3 font-bold">{title}</Tag>
        {action}
      </div>
      {children}
    </Card>
  );
}

/** WhatsApp is for questions only (CLAUDE.md section 3). */
export function NeedHelp({ whatsappUrl, lead = "Ask us to check that a part fits before you pay." }: { readonly whatsappUrl: string; readonly lead?: string }): ReactElement {
  return (
    <Card className="p-5">
      <p className="text-body font-bold">Need help?</p>
      <p className="mt-0.5 mb-3 text-body-s text-gray-500">{lead}</p>
      <a href={whatsappUrl} className={buttonVariants({ variant: "whatsapp", block: true })}>
        <Icon name="whatsapp" size={16} />
        Chat on WhatsApp
      </a>
    </Card>
  );
}
