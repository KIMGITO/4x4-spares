import "server-only";
import { headers } from "next/headers";
import { afterFailure, isLocked, type LockState, NO_LOCK } from "@/lib/sign-in";
import { getDb } from "@/server/db";

/**
 * Rate limits for sign-in, SMS codes and password reset (flows.md, Security requirements:
 * "rate-limited per phone and per IP"; CLAUDE.md 9). Kept in the database because Workers
 * instances share no memory. Numbers are D-79.
 */
export const LIMITS = {
  /** SMS codes sent to one number. */
  smsPerPhone: { max: 3, windowSeconds: 15 * 60 },
  /** SMS codes requested from one IP address (stops one visitor texting many numbers). */
  smsPerIp: { max: 10, windowSeconds: 60 * 60 },
  /** Code, password and sign-up attempts from one IP address. */
  attemptsPerIp: { max: 30, windowSeconds: 15 * 60 },
  /** Password-reset and verification emails to one address. */
  emailsPerAddress: { max: 3, windowSeconds: 15 * 60 },
  /** Orders and quote requests placed by one customer. */
  ordersPerCustomer: { max: 20, windowSeconds: 60 * 60 },
  /** Payments started from one IP address. */
  paymentsPerIp: { max: 30, windowSeconds: 15 * 60 },
  /** Request a part forms sent from one IP address. */
  partRequestsPerIp: { max: 5, windowSeconds: 60 * 60 },
} as const;

export interface Limit {
  readonly max: number;
  readonly windowSeconds: number;
}

const MS_PER_SECOND = 1000;

/**
 * Counts one request against `key` and says whether it is allowed. The window starts at the
 * first request and resets once it has passed.
 */
export async function takeRateLimit(key: string, { max, windowSeconds }: Limit, now: Date = new Date()): Promise<boolean> {
  const db = getDb();
  const nowMs = BigInt(now.getTime());
  const existing = await db.rateLimit.findUnique({ where: { key } });
  if (!existing || nowMs - existing.lastRequest >= BigInt(windowSeconds * MS_PER_SECOND)) {
    await db.rateLimit.upsert({
      where: { key },
      create: { id: crypto.randomUUID(), key, count: 1, lastRequest: nowMs },
      update: { count: 1, lastRequest: nowMs },
    });
    return true;
  }
  if (existing.count >= max) return false;
  await db.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return true;
}

/** The visitor's IP: Cloudflare's header first, then the proxy chain. */
export async function requestIp(): Promise<string> {
  const list = await headers();
  return list.get("cf-connecting-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? list.get("x-real-ip") ?? "unknown";
}

// ---------- 15-minute lock after 5 failures (C-05) ----------

export type LockKey = `phone:${string}` | `email:${string}`;

export async function readLock(key: LockKey): Promise<LockState> {
  const row = await getDb().signInLock.findUnique({ where: { key } });
  return row ? { failures: row.failures, lockedUntil: row.lockedUntil } : NO_LOCK;
}

/** Records a failure and returns the new state (locked after the fifth). */
export async function recordFailure(key: LockKey, now: Date = new Date()): Promise<LockState> {
  const next = afterFailure(await readLock(key), now);
  await getDb().signInLock.upsert({
    where: { key },
    create: { key, failures: next.failures, lockedUntil: next.lockedUntil },
    update: { failures: next.failures, lockedUntil: next.lockedUntil },
  });
  return next;
}

export async function clearLock(key: LockKey): Promise<void> {
  await getDb().signInLock.deleteMany({ where: { key } });
}

export async function lockedNow(key: LockKey, now: Date = new Date()): Promise<LockState | null> {
  const state = await readLock(key);
  return isLocked(state, now) ? state : null;
}
