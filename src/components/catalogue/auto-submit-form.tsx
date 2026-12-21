"use client";

import { type FormEvent, type FormHTMLAttributes, type ReactElement, useEffect, useRef } from "react";
import { usePendingNavigation } from "@/stores/navigation-store";

interface AutoSubmitFormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, "action" | "method" | "onSubmit"> {
  /** Path the filters apply to, e.g. "/ke/shop". */
  readonly action: string;
}

/** The form's filled-in fields as a query string; empty fields ("min=") are left out. */
export function formQuery(form: HTMLFormElement): string {
  const params = new URLSearchParams();
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string" && value !== "") params.append(key, value);
  });
  return params.toString();
}

/**
 * A GET form that applies itself when a field is committed: a checkbox is ticked, a dropdown is
 * chosen, or a text field loses focus after a change. With JavaScript it navigates inside the app
 * (no full reload) and the results area shows that it is loading; without it, the browser submits the plain form.
 */
export function AutoSubmitForm({ action, ...props }: AutoSubmitFormProps): ReactElement {
  const ref = useRef<HTMLFormElement>(null);
  const { navigate } = usePendingNavigation("filter");

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    // The native "change" event fires once a value is committed, not on every keystroke.
    const onChange = (): void => form.requestSubmit();
    form.addEventListener("change", onChange);
    return () => form.removeEventListener("change", onChange);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const query = formQuery(event.currentTarget);
    navigate(query ? `${action}?${query}` : action, { scroll: false });
  }

  return <form ref={ref} action={action} method="get" onSubmit={onSubmit} {...props} />;
}
