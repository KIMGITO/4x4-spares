import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, haveIBeenPwned, phoneNumber, twoFactor } from "better-auth/plugins";
import { io } from "next/cache";
import { cache } from "react";
import { getDb } from "@/server/db";
import { SMS_CODE_LENGTH, SMS_CODE_TTL_MINUTES } from "@/lib/sign-in";
import { sendEmail } from "@/server/email";
import { sendSms } from "@/server/sms";
import { hashPassword, verifyPassword } from "./password";
import { accessControl, CUSTOMER_ROLE, ROLES, STAFF_ROLES } from "./permissions";

/** flows.md, Sign in and Security requirements. */
const MIN_PASSWORD_LENGTH = 8;
/** Characters; keeps typical passwords under bcrypt's 72-byte limit (hashPassword also checks bytes). */
const MAX_PASSWORD_LENGTH = 64;
const SECONDS_PER_MINUTE = 60;
const SMS_CODE_TTL_SECONDS = SMS_CODE_TTL_MINUTES * SECONDS_PER_MINUTE;
/** Wrong codes allowed before the code is void. The 15-minute lock on top is in ./limits.ts (C-05). */
const SMS_CODE_ATTEMPTS = 5;
/** Password-reset and email-confirmation links last one hour. */
const LINK_TTL_SECONDS = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 86_400;
/** Customer sessions; staff are signed out after 30 min idle by the admin guard (Phase 5, test A-05). */
const CUSTOMER_SESSION_DAYS = 30;

/**
 * Accounts created by phone sign-in have no email; Better Auth needs a unique one, so they get an
 * address on the reserved ".invalid" domain, which can never receive mail. Privacy export and
 * My account hide it.
 */
export const PHONE_ONLY_EMAIL_DOMAIN = "phone.invalid";
/** Name of those accounts until the customer sets their own (D-83). */
export const PLACEHOLDER_NAME = "Customer";

/**
 * Endpoints the browser must not call directly: our server actions call them with the
 * 15-minute lock and the per-phone and per-IP limits in front (./limits.ts). Links in emails
 * (/verify-email, /reset-password/:token) and the Google callback stay open.
 */
const SERVER_ACTION_ONLY_PATHS = [
  "/sign-in/email",
  "/sign-up/email",
  "/sign-in/phone-number",
  "/phone-number/send-otp",
  "/phone-number/verify",
  "/phone-number/request-password-reset",
  "/phone-number/reset-password",
  "/request-password-reset",
  "/reset-password",
  "/change-password",
  "/change-email",
  "/update-user",
  "/delete-user",
  "/send-verification-email",
  "/link-social",
  "/unlink-account",
  "/revoke-session",
  "/revoke-sessions",
  "/revoke-other-sessions",
];

/** Two-factor apps show this as the account issuer. */
const TOTP_ISSUER = "4x4 Parts Connect";

/**
 * Better Auth, built per request: on Cloudflare Workers a database connection
 * cannot be shared between requests. Setup reads random values, so it runs at
 * request time (io), never in a prerendered shell.
 */
export const getAuth = cache(async () => {
  await io();
  return createAuth();
});

export type Auth = ReturnType<typeof createAuth>;

function createAuth() {
  return betterAuth({
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    disabledPaths: SERVER_ACTION_ONLY_PATHS,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      password: { hash: hashPassword, verify: verifyPassword },
      // Confirming the email first stops someone registering another person's address (D-79).
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: LINK_TTL_SECONDS,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Reset your 4x4 Parts Connect password",
          text: `Hello ${user.name},\n\nUse this link to choose a new password. It works for one hour:\n${url}\n\nIf you did not ask for this, ignore this email; your password stays the same.`,
        }),
    },
    emailVerification: {
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: LINK_TTL_SECONDS,
      sendVerificationEmail: async ({ user, url }) =>
        sendEmail({
          to: user.email,
          subject: "Confirm your email for 4x4 Parts Connect",
          text: `Hello ${user.name},\n\nConfirm your email to finish creating your account. The link works for one hour:\n${url}\n\nIf you did not create an account, ignore this email.`,
        }),
    },
    socialProviders: googleProvider(),
    account: {
      // A Google sign-in joins an existing account with the same, confirmed email.
      accountLinking: { enabled: true, trustedProviders: ["google"] },
    },
    databaseHooks: {
      // Google sign-in stores name, email and Google ID only (flows.md, Customer accounts).
      user: { create: { before: async (user) => ({ data: { ...user, image: null } }) } },
      account: {
        create: { before: async (account) => ({ data: { ...account, accessToken: null, refreshToken: null, idToken: null } }) },
        update: { before: async (account) => ({ data: { ...account, accessToken: null, refreshToken: null, idToken: null } }) },
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] } },
    session: {
      expiresIn: CUSTOMER_SESSION_DAYS * SECONDS_PER_DAY,
      updateAge: SECONDS_PER_DAY,
    },
    rateLimit: { enabled: true, storage: "database" },
    plugins: [
      phoneNumber({
        otpLength: SMS_CODE_LENGTH,
        expiresIn: SMS_CODE_TTL_SECONDS,
        allowedAttempts: SMS_CODE_ATTEMPTS,
        // First phone sign-in creates the account (flows.md, Sign in step 3).
        signUpOnVerification: {
          getTempEmail: (phone) => `${phone.replace("+", "")}@${PHONE_ONLY_EMAIL_DOMAIN}`,
          getTempName: () => PLACEHOLDER_NAME,
        },
        sendOTP: async ({ phoneNumber: to, code }) =>
          sendSms({ to, text: `Your 4x4 Parts Connect code is ${code}. It expires in ${SMS_CODE_TTL_MINUTES} minutes. Never share it.` }),
      }),
      twoFactor({ issuer: TOTP_ISSUER }),
      admin({ ac: accessControl, roles: ROLES, defaultRole: CUSTOMER_ROLE, adminRoles: [...STAFF_ROLES] }),
      haveIBeenPwned(),
      // Must be last: lets server actions set auth cookies.
      nextCookies(),
    ],
  });
}

/** Google sign-in is offered once its keys exist; without them the button is hidden (D-77). */
export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

function googleProvider(): { google: { clientId: string; clientSecret: string } } | undefined {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { google: { clientId, clientSecret } } : undefined;
}
