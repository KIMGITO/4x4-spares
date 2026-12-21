/**
 * Sign-in rules shared by the sign-in pages, My account and the server (flows.md, Sign in and
 * Security requirements). Pure functions: no database, no request.
 */

/** Wrong SMS codes (or passwords) allowed before entry is locked (C-05). */
export const LOCK_AFTER_FAILURES = 5;
export const LOCK_MINUTES = 15;
const MS_PER_MINUTE = 60_000;

/** How long an SMS code lasts (C-06); Better Auth is set from this too. */
export const SMS_CODE_TTL_MINUTES = 10;
export const SMS_CODE_LENGTH = 6;
/** Seconds before "Resend code" is offered again (screen 10: "Resend in 0:42"). */
export const RESEND_AFTER_SECONDS = 60;

export interface LockState {
  readonly failures: number;
  readonly lockedUntil: Date | null;
}

export const NO_LOCK: LockState = { failures: 0, lockedUntil: null };

export function isLocked(state: LockState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil > now;
}

/** Whole minutes until the lock ends, rounded up: 14 min 10 s -> 15. */
export function lockMinutesLeft(state: LockState, now: Date): number {
  if (!state.lockedUntil) return 0;
  return Math.max(0, Math.ceil((state.lockedUntil.getTime() - now.getTime()) / MS_PER_MINUTE));
}

/**
 * State after one more failure. A finished lock starts a fresh count; the fifth failure
 * locks entry for 15 minutes and resets the count for afterwards.
 */
export function afterFailure(state: LockState, now: Date): LockState {
  const lockOver = state.lockedUntil !== null && state.lockedUntil <= now;
  const failures = (lockOver ? 0 : state.failures) + 1;
  if (failures >= LOCK_AFTER_FAILURES) return { failures: 0, lockedUntil: new Date(now.getTime() + LOCK_MINUTES * MS_PER_MINUTE) };
  return { failures, lockedUntil: lockOver ? null : state.lockedUntil };
}

/** Message shown while locked (C-05: "message explains why"). */
export function lockMessage(minutes: number): string {
  const unit = minutes === 1 ? "minute" : "minutes";
  return `Too many wrong attempts. For your security, sign-in is locked for ${minutes} ${unit}. Try again after that.`;
}

/** Kenyan mobile number as typed ("0712 345 678", "712345678", "+254712345678") -> "+254712345678", or null. */
export function normaliseKenyanPhone(input: string): string | null {
  // Drops spaces, brackets and dashes: "0712 345-678" -> "0712345678"; "abc" is unchanged.
  // https://regex101.com/?regex=%5B%5Cs%28%29-%5D&testString=0712%20345-678
  const digits = input.replace(/[\s()-]/g, "");
  // Matches "0712345678", "712345678", "+254712345678", "254112345678"; rejects "0812345678" and "07123".
  // Optional +254, 254 or 0 prefix, then 9 digits starting with 7 or 1 (Safaricom, Airtel, Telkom).
  // https://regex101.com/?regex=%5E%28%3F%3A%5C%2B%3F254%7C0%29%3F%28%5B17%5D%5Cd%7B8%7D%29%24&testString=0712345678
  const match = /^(?:\+?254|0)?([17]\d{8})$/.exec(digits);
  return match ? `+254${match[1]}` : null;
}

/** "+254712345512" -> "+254 7•• ••• 512" (screen 10). Only the first and last digits stay visible. */
export function maskPhone(phone: string): string {
  // Matches "+254712345512" (groups "7", "12345", "512"); rejects "0712345512".
  // https://regex101.com/?regex=%5E%5C%2B254%28%5Cd%29%28%5Cd%7B5%7D%29%28%5Cd%7B3%7D%29%24&testString=%2B254712345512
  const match = /^\+254(\d)(\d{5})(\d{3})$/.exec(phone);
  if (!match) return phone;
  return `+254 ${match[1]}•• ••• ${match[3]}`;
}

/** Characters of the name shown before the mask, and how many are always hidden. */
const EMAIL_SHOWN_MAX = 7;
const EMAIL_HIDDEN_MIN = 2;

/** "james.mwangi@gmail.com" -> "james.m•••@gmail.com" (screen 11). */
export function maskEmail(email: string): string {
  const [name = "", domain = ""] = email.split("@");
  const shown = name.slice(0, Math.min(EMAIL_SHOWN_MAX, Math.max(1, name.length - EMAIL_HIDDEN_MIN)));
  return `${shown}•••@${domain}`;
}

/**
 * Where to go after signing in: the page the customer came from, if it is a page on this site.
 * Anything else (other sites, "//evil.example", API routes) falls back, so the link cannot be
 * used to send people elsewhere.
 */
export function safeNextPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if (raw.startsWith("/api/") || raw.startsWith("/admin")) return fallback;
  return raw;
}

/** First match wins, so Edge and Opera (which also say "Chrome") come before Chrome, and Chrome before Safari. */
const BROWSERS: readonly (readonly [readonly string[], string])[] = [
  [["Edg/"], "Edge"],
  [["OPR/", "Opera"], "Opera"],
  [["SamsungBrowser"], "Samsung Internet"],
  [["Firefox/", "FxiOS"], "Firefox"],
  [["Chrome/", "CriOS"], "Chrome"],
  [["Safari/"], "Safari"],
];

/** iPhone and Android come before Mac and Linux, which their user agents also mention. */
const SYSTEMS: readonly (readonly [readonly string[], string])[] = [
  [["iPhone"], "iPhone"],
  [["iPad"], "iPad"],
  [["Android"], "Android"],
  [["Windows"], "Windows"],
  [["Mac OS X", "Macintosh"], "Mac"],
  [["CrOS"], "Chromebook"],
  [["Linux"], "Linux"],
];

function firstMatch(userAgent: string, table: readonly (readonly [readonly string[], string])[]): string | undefined {
  return table.find(([marks]) => marks.some((mark) => userAgent.includes(mark)))?.[1];
}

/** "Chrome on Windows" from a browser's user agent, for Active devices (screen 11). */
export function deviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown device";
  const browser = firstMatch(userAgent, BROWSERS);
  const system = firstMatch(userAgent, SYSTEMS);
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system ?? "Unknown device";
}

/** True for phones and tablets, to show a phone icon instead of a laptop. */
export function isMobileDevice(userAgent: string | null | undefined): boolean {
  return ["iPhone", "iPad", "Android"].some((mark) => userAgent?.includes(mark) ?? false);
}
