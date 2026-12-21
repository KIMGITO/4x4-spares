"use client";

import { useRouter } from "next/navigation";
import { type ReactElement, useCallback, useEffect, useState } from "react";
import { checkOrderPayment, startOrderPayment } from "@/app/[country]/pay-actions";
import { PaymentLogos, type PaymentMark } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FormAlert } from "@/components/ui/notice";
import { OptionCard } from "@/components/ui/option-card";
import { Spinner } from "@/components/ui/spinner";
import { formatMoney } from "@/lib/money";
import { CHANNEL_LABELS, PAYMENT_CHANNELS, type PaymentChannel } from "@/lib/orders/payment";
import type { PayableRef } from "@/lib/orders/payable-ref";
import { openPaystack } from "@/lib/paystack-popup";

interface PayPanelProps {
  readonly country: string;
  readonly payable: PayableRef;
  readonly totalMinor: number;
  /** Where to go once our server says the order is paid. */
  readonly paidPath: string;
  /** A payment was started earlier: check it before offering another. */
  readonly resume: boolean;
}

type Stage = "choose" | "starting" | "popup" | "confirming";

const POLL_MS = 3000;
/** Three minutes: an M-Pesa prompt has long expired by then. */
const MAX_POLLS = 60;

const MARKS: Readonly<Record<PaymentChannel, readonly PaymentMark[]>> = { mpesa: ["mpesa"], card: ["visa", "mastercard"] };
const HINTS: Readonly<Record<PaymentChannel, string>> = { mpesa: "Enter your PIN on your phone", card: "Visa or Mastercard" };

const NOT_COMPLETED = "The payment was not completed, so your order is still waiting for payment. You can try again.";
const NOT_CONFIRMED = "We have not had confirmation from Paystack yet. If you paid, your order updates by itself and we send you a message. Do not pay again until you have checked.";

/** M-Pesa or card, then Paystack's popup (screen 4, Payment method). "Paid" is only ever shown when our server says so. */
export function PayPanel({ country, payable, totalMinor, paidPath, resume }: PayPanelProps): ReactElement {
  const router = useRouter();
  const [channel, setChannel] = useState<PaymentChannel>("mpesa");
  const [stage, setStage] = useState<Stage>(resume ? "confirming" : "choose");
  /** A payment left open earlier gets one check, not three minutes of waiting. */
  const [pollsLeft, setPollsLeft] = useState(resume ? 1 : MAX_POLLS);
  const [message, setMessage] = useState<string | null>(null);
  const payableKey = JSON.stringify(payable);

  const stop = useCallback((text: string | null) => {
    setStage("choose");
    setMessage(text);
  }, []);

  useEffect(() => {
    if (stage !== "confirming") return;
    let current = true;
    const check = async (): Promise<void> => {
      const progress = await checkOrderPayment(country, JSON.parse(payableKey), true).catch(() => "waiting" as const);
      if (!current) return;
      if (progress === "paid") return router.replace(paidPath);
      if (progress === "failed") return stop(NOT_COMPLETED);
      if (progress === "closed") return router.refresh();
      if (pollsLeft <= 1) return stop(resume && pollsLeft === 1 ? null : NOT_CONFIRMED);
      setPollsLeft(pollsLeft - 1);
    };
    const timer = setTimeout(() => void check(), pollsLeft === MAX_POLLS || pollsLeft === 1 ? 0 : POLL_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [stage, pollsLeft, country, payableKey, paidPath, resume, router, stop]);

  const confirm = (polls: number): void => {
    setPollsLeft(polls);
    setStage("confirming");
  };

  const pay = async (): Promise<void> => {
    setMessage(null);
    setStage("starting");
    try {
      const result = await startOrderPayment(country, payable, { channel, shownTotalMinor: totalMinor });
      if (result.kind === "paid") return router.replace(paidPath);
      if (result.kind === "error") return stop(result.error);
      if (result.kind === "price_changed") {
        router.refresh();
        return stop(`The price hold ended and the total is now ${formatMoney(result.totalMinor)}. Nothing was charged. Check it, then pay.`);
      }
      setStage("popup");
      await openPaystack(result.accessCode, {
        onSuccess: () => confirm(MAX_POLLS),
        onCancel: () => stop(NOT_COMPLETED),
        onError: () => stop(NOT_COMPLETED),
      });
    } catch {
      stop("Paystack could not be opened. Nothing was charged. Check your connection and try again.");
    }
  };

  const busy = stage !== "choose";
  return (
    <div className="flex flex-col gap-4">
      <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Payment method</legend>
        {PAYMENT_CHANNELS.map((option) => (
          <OptionCard key={option} name="channel" value={option} checked={channel === option} disabled={busy} onSelect={() => setChannel(option)}>
            <span className="min-w-0 flex-1">
              <span className="block text-body font-bold">{CHANNEL_LABELS[option]}</span>
              <span className="block text-label text-gray-500">{HINTS[option]}</span>
            </span>
            <PaymentLogos marks={MARKS[option]} />
          </OptionCard>
        ))}
      </fieldset>
      {message ? <FormAlert tone="error">{message}</FormAlert> : null}
      <Button size="lg" block disabled={busy} aria-busy={busy} onClick={() => void pay()}>
        {busy ? <Spinner /> : <Icon name="lock" size={18} />}
        {buttonLabel(stage, totalMinor, channel)}
      </Button>
      <p className="text-label text-gray-500">Payments are processed securely by Paystack. We never see or keep your card number or M-Pesa PIN.</p>
    </div>
  );
}

function buttonLabel(stage: Stage, totalMinor: number, channel: PaymentChannel): string {
  if (stage === "confirming") return "Checking your payment";
  if (stage === "choose") return `Pay ${formatMoney(totalMinor)} with ${channel === "mpesa" ? "M-Pesa" : "card"}`;
  return "Opening Paystack";
}
