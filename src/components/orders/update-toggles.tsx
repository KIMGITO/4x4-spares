"use client";

import { type ReactElement, useState, useTransition } from "react";
import { setOrderUpdates } from "@/app/[country]/(store)/account/order-actions";
import { Toggle } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { FormAlert } from "@/components/ui/notice";

export interface UpdateChannels {
  readonly sms: boolean;
  readonly email: boolean;
}

/** "Get updates" (screen 14): SMS and email. WhatsApp is for questions only (D-17). */
export function UpdateToggles({ orderId, initial, hasEmail }: { readonly orderId: string; readonly initial: UpdateChannels; readonly hasEmail: boolean }): ReactElement {
  const [channels, setChannels] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const change = (next: UpdateChannels): void => {
    const before = channels;
    setChannels(next);
    startTransition(async () => {
      const saved = await setOrderUpdates(orderId, next).catch(() => false);
      setFailed(!saved);
      if (!saved) setChannels(before);
    });
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-3 text-body-s">
        <Icon name="phone" size={18} />
        <span className="flex-1">SMS</span>
        <Toggle label="SMS updates" checked={channels.sms} disabled={pending} onChange={(sms) => change({ ...channels, sms })} />
      </p>
      <p className="flex items-center gap-3 text-body-s">
        <Icon name="mail" size={18} />
        <span className="flex-1">{hasEmail ? "Email" : "Email (add one when you sign in with Google or email)"}</span>
        <Toggle label="Email updates" checked={hasEmail && channels.email} disabled={pending || !hasEmail} onChange={(email) => change({ ...channels, email })} />
      </p>
      {failed ? <FormAlert tone="error">That was not saved. Please try again.</FormAlert> : null}
    </div>
  );
}
