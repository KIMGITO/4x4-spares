import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, haveIBeenPwned, phoneNumber, twoFactor } from "better-auth/plugins";
import { io } from "next/cache";
import { cache } from "react";
import { getDb } from "@/server/db";
import { sendSms } from "@/server/sms";
import { hashPassword, verifyPassword } from "./password";
import { accessControl, CUSTOMER_ROLE, ROLES, STAFF_ROLES } from "./permissions";

/** flows.md, Sign in and Security requirements. */
const MIN_PASSWORD_LENGTH = 8;
/** Characters; keeps typical passwords under bcrypt's 72-byte limit (hashPassword also checks bytes). */
const MAX_PASSWORD_LENGTH = 64;
const SMS_CODE_LENGTH = 6;
const SECONDS_PER_MINUTE = 60;
const SMS_CODE_TTL_MINUTES = 10;
const SMS_CODE_TTL_SECONDS = SMS_CODE_TTL_MINUTES * SECONDS_PER_MINUTE;
/** Wrong codes allowed before the code is void. The 15-minute lock on top of this is added in Phase 3 (test C-05). */
const SMS_CODE_ATTEMPTS = 5;
const SECONDS_PER_DAY = 86_400;
/** Customer sessions; staff are signed out after 30 min idle by the admin guard (Phase 5, test A-05). */
const CUSTOMER_SESSION_DAYS = 30;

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
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      password: { hash: hashPassword, verify: verifyPassword },
    },
    socialProviders: googleProvider(),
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

/** Google sign-in is offered once its keys exist (Phase 3). */
function googleProvider(): { google: { clientId: string; clientSecret: string } } | undefined {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { google: { clientId, clientSecret } } : undefined;
}
