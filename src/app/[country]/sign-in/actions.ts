"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { type ActionResult, fail, firstFieldErrors } from "@/lib/action-result";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import {
  codeSchema,
  forgotPasswordSchema,
  phoneSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/schemas/account";
import { safeNextPath } from "@/lib/sign-in";
import { authErrorCode, authErrorMessage } from "@/server/auth/errors";
import { ipAllowed, lockedResult, sendPhoneCode, TOO_MANY_REQUESTS, verifyPhoneCode, wrongAttempt } from "@/server/auth/guard";
import { getAuth } from "@/server/auth/index";
import { clearLock, LIMITS, type LockKey, takeRateLimit } from "@/server/auth/limits";
import { EmailNotConfiguredError } from "@/server/email";
import { PENDING_PHONE_COOKIE, pendingPhoneCookie } from "./pending-phone";

const EMAIL_UNAVAILABLE = "We cannot send email yet. Continue with Google or use your phone number.";

function homeFor(country: string): string {
  return paths(toCountryCode(country)).account;
}

// ---------- Email + password (flows.md, Sign in step 2) ----------

export async function signInWithEmail(country: string, next: string, input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  const { email, password } = parsed.data;
  const key: LockKey = `email:${email}`;
  const locked = await lockedResult(key);
  if (locked) return locked;
  if (!(await ipAllowed("sign-in"))) return fail(TOO_MANY_REQUESTS);
  try {
    const auth = await getAuth();
    await auth.api.signInEmail({ body: { email, password, rememberMe: true, callbackURL: safeNextPath(next, homeFor(country)) }, headers: await headers() });
  } catch (error) {
    const code = authErrorCode(error);
    if (code === "INVALID_EMAIL_OR_PASSWORD") return wrongAttempt(key, "That email and password do not match.");
    if (error instanceof EmailNotConfiguredError) return fail(EMAIL_UNAVAILABLE);
    return fail(authErrorMessage(error));
  }
  await clearLock(key);
  redirect(safeNextPath(next, homeFor(country)));
}

export async function createAccount(country: string, next: string, input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  if (!(await ipAllowed("sign-up"))) return fail(TOO_MANY_REQUESTS);
  const { name, email, password } = parsed.data;
  try {
    const auth = await getAuth();
    // The confirmation link signs the customer in and returns them to the page they came from.
    await auth.api.signUpEmail({ body: { name, email, password, callbackURL: safeNextPath(next, homeFor(country)) }, headers: await headers() });
  } catch (error) {
    if (error instanceof EmailNotConfiguredError) return fail(EMAIL_UNAVAILABLE);
    const code = authErrorCode(error);
    if (code === "PASSWORD_COMPROMISED") return fail(authErrorMessage(error), { password: authErrorMessage(error) });
    return fail(authErrorMessage(error));
  }
  // Same answer whether or not the email already had an account, so nobody can test addresses.
  return { ok: true, message: `We have sent a link to ${email}. Open it within one hour to finish creating your account.` };
}

export async function requestPasswordReset(country: string, input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  const { email } = parsed.data;
  const allowed = (await takeRateLimit(`reset:email:${email}`, LIMITS.emailsPerAddress)) && (await ipAllowed("reset"));
  if (!allowed) return fail(TOO_MANY_REQUESTS);
  try {
    const auth = await getAuth();
    await auth.api.requestPasswordReset({ body: { email, redirectTo: `${paths(toCountryCode(country)).signIn}/reset` }, headers: await headers() });
  } catch (error) {
    if (error instanceof EmailNotConfiguredError) return fail(EMAIL_UNAVAILABLE);
    return fail(authErrorMessage(error));
  }
  return { ok: true, message: `If ${email} has an account, we have sent it a link to choose a new password. The link works for one hour.` };
}

export async function resetPassword(country: string, token: string, input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  if (!(await ipAllowed("reset"))) return fail(TOO_MANY_REQUESTS);
  try {
    const auth = await getAuth();
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token }, headers: await headers() });
  } catch (error) {
    const message = authErrorMessage(error);
    return authErrorCode(error) === "PASSWORD_COMPROMISED" ? fail(message, { password: message }) : fail(message);
  }
  redirect(`${paths(toCountryCode(country)).signIn}?reset=done`);
}

// ---------- Phone + SMS code (flows.md, Sign in step 3; C-05, C-06) ----------

export async function sendSignInCode(country: string, next: string, input: unknown): Promise<ActionResult> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  const { phone } = parsed.data;
  const problem = await sendPhoneCode(phone);
  if (problem) return problem;
  (await cookies()).set(PENDING_PHONE_COOKIE, phone, pendingPhoneCookie());
  const verify = `${paths(toCountryCode(country)).signIn}/verify`;
  redirect(next ? `${verify}?next=${encodeURIComponent(safeNextPath(next, homeFor(country)))}` : verify);
}

async function pendingPhone(): Promise<string | undefined> {
  return (await cookies()).get(PENDING_PHONE_COOKIE)?.value;
}

export async function resendSignInCode(): Promise<ActionResult> {
  const phone = await pendingPhone();
  if (!phone) return fail("Enter your phone number again.");
  return (await sendPhoneCode(phone)) ?? { ok: true, message: "We have sent a new code." };
}

export async function verifySignInCode(country: string, next: string, input: unknown): Promise<ActionResult> {
  const parsed = codeSchema.safeParse(input);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  const phone = await pendingPhone();
  if (!phone) return fail("Your code has expired. Enter your phone number again.");
  const problem = await verifyPhoneCode(phone, parsed.data.code);
  if (problem) return problem;
  (await cookies()).delete(PENDING_PHONE_COOKIE);
  redirect(safeNextPath(next, homeFor(country)));
}

// ---------- Google (flows.md, Sign in step 1; C-04) ----------

export async function continueWithGoogle(country: string, next: string): Promise<void> {
  const signIn = paths(toCountryCode(country)).signIn;
  const auth = await getAuth();
  const { url } = await auth.api.signInSocial({
    body: { provider: "google", callbackURL: safeNextPath(next, homeFor(country)), errorCallbackURL: `${signIn}?error=google` },
    headers: await headers(),
  });
  if (!url) redirect(`${signIn}?error=google`);
  redirect(url);
}
