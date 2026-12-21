import type { IconName } from "@/components/ui/icon";

export interface TimelineStep {
  readonly key: string;
  readonly label: string;
  readonly icon: IconName;
  readonly state: "done" | "current" | "next";
  /** "20 Dec, 10:40" when done, "Estimated 3–9 Jan" when not. */
  readonly date?: string;
  readonly detail?: string;
}

/** Everything the tracking link may show: first name and town only (C-18). My orders adds the rest around it. */
export interface TrackingView {
  readonly number: string;
  readonly firstName: string | null;
  readonly town: string;
  readonly headline: string;
  readonly line: string;
  readonly delayReason?: string;
  /** Dubai to Nairobi bar, 0 to 100; absent for Nairobi stock and before payment. */
  readonly routePercent?: number;
  readonly bySea: boolean;
  readonly steps: readonly TimelineStep[];
  readonly details: readonly { readonly label: string; readonly value: string }[];
  readonly items: readonly { readonly id: string; readonly name: string; readonly imageUrl: string | null; readonly quantity: number }[];
}
