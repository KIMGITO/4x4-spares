import "server-only";
import { isAPIError } from "better-auth/api";

/** The Better Auth error code ("INVALID_OTP", "EMAIL_NOT_VERIFIED"...) or undefined for other errors. */
export function authErrorCode(error: unknown): string | undefined {
  if (!isAPIError(error)) return undefined;
  const code: unknown = (error.body as { code?: unknown } | undefined)?.code;
  return typeof code === "string" ? code : undefined;
}

/** Plain-English messages for the codes customers can meet; anything else gets the fallback. */
const MESSAGES: Readonly<Record<string, string>> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password do not match. Check them, or reset your password.",
  EMAIL_NOT_VERIFIED: "Confirm your email first. We have sent you a new link.",
  USER_ALREADY_EXISTS: "There is already an account with this email. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "There is already an account with this email. Sign in instead.",
  PASSWORD_COMPROMISED: "This password has appeared in a data breach elsewhere. Choose a different one.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Use at most 64 characters.",
  INVALID_PASSWORD: "Your current password is not right.",
  INVALID_TOKEN: "This link is no longer valid. Ask for a new one.",
  TOKEN_EXPIRED: "This link has expired. Ask for a new one.",
  OTP_EXPIRED: "This code has expired. Send a new code.",
  OTP_NOT_FOUND: "This code has expired or was already used. Send a new code.",
  TOO_MANY_ATTEMPTS: "Too many wrong codes. Send a new code.",
  INVALID_OTP: "That code is not right. Check the SMS and try again.",
  PHONE_NUMBER_EXIST: "This number is already used by another account.",
  SESSION_NOT_FRESH: "For your security, sign in again before making this change.",
  SESSION_EXPIRED: "For your security, sign in again before making this change.",
  FAILED_TO_UNLINK_LAST_ACCOUNT: "This is your only way to sign in. Add a password or phone number first.",
};

export const SOMETHING_WENT_WRONG = "Something went wrong on our side. Try again in a minute.";

export function authErrorMessage(error: unknown, fallback: string = SOMETHING_WENT_WRONG): string {
  const code = authErrorCode(error);
  return (code && MESSAGES[code]) ?? fallback;
}
