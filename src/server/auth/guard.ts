import "server-only";
import { headers } from "next/headers";
import { type ActionResult, fail } from "@/lib/action-result";
import { LOCK_AFTER_FAILURES, LOCK_MINUTES, lockMessage, lockMinutesLeft } from "@/lib/sign-in";
import { SmsNotConfiguredError } from "@/server/sms";
import { authErrorCode, authErrorMessage } from "./errors";
import { getAuth } from "./index";
import { clearLock, LIMITS, type LockKey, lockedNow, recordFailure, requestIp, takeRateLimit } from "./limits";

/**
 * Checks shared by the sign-in and My account actions: rate limits, the 15-minute lock, and the
 * SMS code steps. Plain server code (not "use server"), so none of it can be called from a browser.
 */

export const TOO_MANY_REQUESTS = "Too many attempts from this connection. Wait 15 minutes and try again.";
export const SMS_UNAVAILABLE = "Sign-in by SMS is not available yet. Continue with Google or use your email.";

/** Rate limit per IP for sign-in, sign-up, reset and code attempts. */
export async function ipAllowed(kind: string): Promise<boolean> {
  return takeRateLimit(`${kind}:ip:${await requestIp()}`, LIMITS.attemptsPerIp);
}

export async function lockedResult(key: LockKey): Promise<ActionResult | null> {
  const lock = await lockedNow(key);
  return lock ? fail(lockMessage(lockMinutesLeft(lock, new Date()))) : null;
}

/** Records a wrong password or code; says how many tries are left, or that entry is now locked. */
export async function wrongAttempt(key: LockKey, message: string): Promise<ActionResult> {
  const state = await recordFailure(key);
  if (state.lockedUntil) return fail(lockMessage(lockMinutesLeft(state, new Date())));
  const left = LOCK_AFTER_FAILURES - state.failures;
  return fail(`${message} ${left} ${left === 1 ? "try" : "tries"} left before code entry is locked for ${LOCK_MINUTES} minutes.`);
}

/** Sends a sign-in or confirm-number code, after the lock and the per-phone and per-IP limits. Null when sent. */
export async function sendPhoneCode(phone: string): Promise<ActionResult | null> {
  const locked = await lockedResult(`phone:${phone}`);
  if (locked) return locked;
  const ip = await requestIp();
  const allowed = (await takeRateLimit(`sms:phone:${phone}`, LIMITS.smsPerPhone)) && (await takeRateLimit(`sms:ip:${ip}`, LIMITS.smsPerIp));
  if (!allowed) return fail("Too many codes requested. Wait 15 minutes, then ask for a new code.");
  try {
    const auth = await getAuth();
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone }, headers: await headers() });
  } catch (error) {
    if (error instanceof SmsNotConfiguredError) return fail(SMS_UNAVAILABLE);
    return fail(authErrorMessage(error, "We could not send the SMS. Check the number and try again."));
  }
  return null;
}

/**
 * Checks a code (C-05, C-06). Signs in, or with `updatePhoneNumber` sets the signed-in customer's
 * number. Null when the code was right.
 */
export async function verifyPhoneCode(phone: string, code: string, updatePhoneNumber = false): Promise<ActionResult | null> {
  const key: LockKey = `phone:${phone}`;
  const locked = await lockedResult(key);
  if (locked) return locked;
  if (!(await ipAllowed("sms-verify"))) return fail(TOO_MANY_REQUESTS);
  try {
    const auth = await getAuth();
    await auth.api.verifyPhoneNumber({ body: { phoneNumber: phone, code, updatePhoneNumber }, headers: await headers() });
  } catch (error) {
    const reason = authErrorCode(error);
    if (reason === "INVALID_OTP" || reason === "TOO_MANY_ATTEMPTS") return wrongAttempt(key, "That code is not right.");
    if (reason === "OTP_EXPIRED" || reason === "OTP_NOT_FOUND") return fail("This code has expired. Send a new code.");
    return fail(authErrorMessage(error));
  }
  await clearLock(key);
  return null;
}
