"use client";

import { type ReactElement, useState } from "react";
import { Button } from "./button";

/** Copies a link, and says so. If the browser refuses, the link is shown to copy by hand. */
export function CopyButton({ text, label }: { readonly text: string; readonly label: string }): ReactElement {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
    }
  };
  return (
    <>
      <Button variant="outline" block onClick={() => void copy()}>
        <span aria-live="polite">{state === "copied" ? "Link copied" : label}</span>
      </Button>
      {state === "manual" ? <p className="mt-2 text-label break-all text-gray-700">{text}</p> : null}
    </>
  );
}
