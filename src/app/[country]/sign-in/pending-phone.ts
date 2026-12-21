import { SMS_CODE_TTL_MINUTES } from "@/lib/sign-in";

/**
 * The number a code was sent to, kept in an HttpOnly cookie between the phone and code screens,
 * so the number never appears in a URL or server log.
 */
export const PENDING_PHONE_COOKIE = "pc4x4_sms_phone";

const SECONDS_PER_MINUTE = 60;
/** A little longer than the code itself, so "code expired" can be shown instead of "start again". */
const COOKIE_MINUTES = SMS_CODE_TTL_MINUTES + 5;

export function pendingPhoneCookie(): { httpOnly: true; secure: boolean; sameSite: "lax"; path: string; maxAge: number } {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: COOKIE_MINUTES * SECONDS_PER_MINUTE };
}
