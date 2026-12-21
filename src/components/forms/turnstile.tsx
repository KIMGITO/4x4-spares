"use client";

import { type ReactElement, useEffect, useRef } from "react";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SCRIPT_ID = "turnstile-script";

interface TurnstileApi {
  readonly render: (element: HTMLElement, options: { readonly sitekey: string; readonly callback: (token: string) => void; readonly "expired-callback": () => void }) => string;
  readonly remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Cloudflare's "not a robot" check. Needed for security, so it loads without cookie consent, and only on pages that use it. */
export function Turnstile({ siteKey, onToken }: { readonly siteKey: string; readonly onToken: (token: string) => void }): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onToken);
  useEffect(() => {
    report.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let widget: string | undefined;
    const show = (): void => {
      if (widget || !box.current || !window.turnstile) return;
      widget = window.turnstile.render(box.current, { sitekey: siteKey, callback: (token) => report.current(token), "expired-callback": () => report.current("") });
    };
    const existing = document.getElementById(SCRIPT_ID);
    const script = existing ?? Object.assign(document.createElement("script"), { id: SCRIPT_ID, src: SCRIPT_URL, async: true });
    script.addEventListener("load", show);
    if (existing) show();
    else document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", show);
      if (widget) window.turnstile?.remove(widget);
    };
  }, [siteKey]);

  return <div ref={box} />;
}
