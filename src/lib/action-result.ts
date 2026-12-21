/** What every form's server action returns: shown under the form, never thrown at the visitor. */
export type ActionResult =
  | { readonly ok: true; readonly message?: string }
  | { readonly ok: false; readonly error: string; readonly fieldErrors?: Readonly<Record<string, string>> };

export const OK: ActionResult = { ok: true };

export function fail(error: string, fieldErrors?: Readonly<Record<string, string>>): ActionResult {
  return { ok: false, error, fieldErrors };
}

/** First message per field from a Zod error's flattened field errors. */
export function firstFieldErrors(fieldErrors: Readonly<Record<string, readonly string[] | undefined>>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fieldErrors).flatMap(([field, messages]) => (messages?.[0] ? [[field, messages[0]] as const] : [])),
  );
}
