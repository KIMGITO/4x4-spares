import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * "off" only while developing without keys. In production a missing key closes the form instead of
 * leaving it open to robots.
 */
export function turnstileMode(): "on" | "off" | "closed" {
  if (process.env.TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY) return "on";
  return process.env.NODE_ENV === "production" ? "closed" : "off";
}

/** True when Cloudflare confirms the visitor passed the check. */
export async function passedTurnstile(token: string | null, ip: string): Promise<boolean> {
  const mode = turnstileMode();
  if (mode !== "on") return mode === "off";
  if (!token) return false;
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY ?? "", response: token, remoteip: ip });
  const response = await fetch(VERIFY_URL, { method: "POST", body });
  if (!response.ok) return false;
  const result = (await response.json()) as { readonly success?: boolean };
  return result.success === true;
}
