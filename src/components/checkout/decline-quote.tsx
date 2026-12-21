"use client";

import { type ReactElement, useState, useTransition } from "react";
import { declineQuoteAction } from "@/app/[country]/pay-actions";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/notice";

/** Decline asks once more, because a declined quote cannot be opened again. */
export function DeclineQuote({ country, token }: { readonly country: string; readonly token: string }): ReactElement {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const decline = (): void =>
    startTransition(async () => {
      const result = await declineQuoteAction(country, token);
      if (!result.ok) setError(result.error);
    });

  if (!asking) {
    return (
      <Button variant="outline" size="lg" block onClick={() => setAsking(true)}>
        Decline quote
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-md border border-gray-300 p-4">
      <p className="text-body-s text-gray-700">Decline this quote? The request closes and nothing is charged.</p>
      {error ? <FormAlert tone="error">{error}</FormAlert> : null}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" disabled={pending} aria-busy={pending} onClick={decline}>
          {pending ? "Closing" : "Yes, decline"}
        </Button>
        <Button variant="outline" disabled={pending} onClick={() => setAsking(false)}>
          Keep quote
        </Button>
      </div>
    </div>
  );
}
