import { describe, expect, it } from "vitest";
import { firstName } from "@/lib/account-summary";
import { routeExists, toRouteIndex } from "@/lib/route-index";
import { addressSchema, codeSchema, garageVehicleSchema, MAX_PASSWORD_LENGTH, passwordSchema, phoneSchema, signUpSchema } from "@/lib/schemas/account";
import {
  afterFailure,
  deviceLabel,
  isLocked,
  LOCK_AFTER_FAILURES,
  LOCK_MINUTES,
  lockMessage,
  lockMinutesLeft,
  maskEmail,
  maskPhone,
  NO_LOCK,
  normaliseKenyanPhone,
  safeNextPath,
} from "@/lib/sign-in";

const MS_PER_MINUTE = 60_000;
const now = new Date("2026-12-21T09:00:00Z");
const minutesLater = (minutes: number): Date => new Date(now.getTime() + minutes * MS_PER_MINUTE);

describe("15-minute lock after 5 wrong codes (C-05)", () => {
  it("counts the first four failures without locking", () => {
    const state = Array.from({ length: LOCK_AFTER_FAILURES - 1 }).reduce<typeof NO_LOCK>((s) => afterFailure(s, now), NO_LOCK);
    expect(state.failures).toBe(LOCK_AFTER_FAILURES - 1);
    expect(isLocked(state, now)).toBe(false);
  });

  it("locks on the fifth failure for 15 minutes", () => {
    const state = Array.from({ length: LOCK_AFTER_FAILURES }).reduce<typeof NO_LOCK>((s) => afterFailure(s, now), NO_LOCK);
    expect(isLocked(state, now)).toBe(true);
    expect(lockMinutesLeft(state, now)).toBe(LOCK_MINUTES);
    expect(isLocked(state, minutesLater(LOCK_MINUTES - 1))).toBe(true);
    expect(isLocked(state, minutesLater(LOCK_MINUTES))).toBe(false);
  });

  it("starts a fresh count once the lock is over", () => {
    const locked = { failures: 0, lockedUntil: now };
    expect(afterFailure(locked, minutesLater(1))).toEqual({ failures: 1, lockedUntil: null });
  });

  it("explains why entry is locked", () => {
    expect(lockMessage(LOCK_MINUTES)).toContain(`locked for ${LOCK_MINUTES} minutes`);
    expect(lockMessage(1)).toContain("locked for 1 minute.");
  });
});

describe("phone numbers", () => {
  it.each([
    ["0712345678", "+254712345678"],
    ["0712 345 678", "+254712345678"],
    ["712345678", "+254712345678"],
    ["+254712345678", "+254712345678"],
    ["254112345678", "+254112345678"],
    ["(0712) 345-678", "+254712345678"],
  ])("reads %s as %s", (input, expected) => {
    expect(normaliseKenyanPhone(input)).toBe(expected);
  });

  it.each(["0812345678", "07123", "+255712345678", "abc", ""])("rejects %s", (input) => {
    expect(normaliseKenyanPhone(input)).toBeNull();
  });

  it("masks all but the first and last digits (screen 10)", () => {
    expect(maskPhone("+254712345512")).toBe("+254 7•• ••• 512");
  });

  it("validates through the shared form schema", () => {
    expect(phoneSchema.parse({ phone: "0712 345 678" })).toEqual({ phone: "+254712345678" });
    expect(phoneSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });
});

describe("return to the page the customer came from (C-04)", () => {
  it("keeps paths on this site", () => {
    expect(safeNextPath("/ke/brakes/prado-150-front-brake-pads", "/ke/account")).toBe("/ke/brakes/prado-150-front-brake-pads");
    expect(safeNextPath("/ke/shop?vehicle=prado-150", "/ke/account")).toBe("/ke/shop?vehicle=prado-150");
  });

  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "/api/auth/sign-out", "/admin", "", undefined, null])("falls back for %s", (raw) => {
    expect(safeNextPath(raw, "/ke/account")).toBe("/ke/account");
  });
});

describe("account display helpers", () => {
  it("masks emails (screen 11)", () => {
    expect(maskEmail("james.mwangi@gmail.com")).toBe("james.m•••@gmail.com");
    expect(maskEmail("jo@x.com")).toBe("j•••@x.com");
  });

  it.each([
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36", "Chrome on Windows"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1", "Safari on iPhone"],
    ["Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36", "Chrome on Android"],
    ["Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0", "Edge on Windows"],
    [null, "Unknown device"],
  ])("names %s", (agent, label) => {
    expect(deviceLabel(agent)).toBe(label);
  });

  it("uses the first name in the header", () => {
    expect(firstName("James  Mwangi")).toBe("James");
  });
});

describe("account form schemas", () => {
  it("needs a 6-digit code (C-05, C-06)", () => {
    expect(codeSchema.safeParse({ code: "482913" }).success).toBe(true);
    expect(codeSchema.safeParse({ code: "48291" }).success).toBe(false);
    expect(codeSchema.safeParse({ code: "48a913" }).success).toBe(false);
  });

  it("keeps passwords between 8 and 64 characters", () => {
    const base = { name: "Jane", email: "jane@example.com" };
    expect(signUpSchema.safeParse({ ...base, password: "short" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...base, password: "a".repeat(MAX_PASSWORD_LENGTH + 1) }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...base, password: "long enough" }).success).toBe(true);
  });

  it("lowercases emails so the lock and limits count one address once", () => {
    expect(signUpSchema.parse({ name: "Jane", email: " Jane@Example.COM ", password: "long enough" }).email).toBe("jane@example.com");
  });

  it("needs matching passwords", () => {
    expect(passwordSchema.safeParse({ password: "long enough", confirm: "different!" }).success).toBe(false);
  });

  it("checks addresses and garage years", () => {
    const address = { label: "Home", recipientName: "Jane", phone: "0712345678", town: "Nairobi", details: "Kilimani, Argwings Kodhek Rd" };
    expect(addressSchema.parse(address).phone).toBe("+254712345678");
    expect(addressSchema.safeParse({ ...address, town: "" }).success).toBe(false);
    expect(garageVehicleSchema.safeParse({ vehicle: "prado-150", year: "2016" }).success).toBe(true);
    expect(garageVehicleSchema.safeParse({ vehicle: "prado-150", year: "" }).success).toBe(true);
    expect(garageVehicleSchema.safeParse({ vehicle: "prado-150", year: "16" }).success).toBe(false);
  });
});

describe("sign-in and account routes pass the proxy's 404 check", () => {
  const index = toRouteIndex({ categories: ["brakes"], products: [], vehicles: [] });

  it.each([["sign-in"], ["sign-in", "verify"], ["sign-in", "reset"], ["account"], ["account", "garage"], ["account", "privacy"]])("%s/%s exists", (...segments) => {
    expect(routeExists(segments, index)).toBe(true);
  });

  it.each([["sign-in", "nope"], ["account", "garage", "extra"], ["account", "orders"]])("%s/%s does not", (...segments) => {
    expect(routeExists(segments, index)).toBe(false);
  });
});
