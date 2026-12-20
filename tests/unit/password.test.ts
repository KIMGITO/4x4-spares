// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hashPassword, MAX_PASSWORD_BYTES, PasswordTooLongError, verifyPassword } from "@/server/auth/password";

/** bcrypt at cost 11 takes a moment. */
const HASH_TIMEOUT_MS = 20_000;

describe("password hashing (flows.md: bcrypt or Argon2)", { timeout: HASH_TIMEOUT_MS }, () => {
  it("hashes with bcrypt and verifies the right password only", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash.startsWith("$2")).toBe(true);
    expect(await verifyPassword({ hash, password: "correct horse battery" })).toBe(true);
    expect(await verifyPassword({ hash, password: "wrong horse battery" })).toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword("same password")).not.toBe(await hashPassword("same password"));
  });

  it("refuses passwords longer than bcrypt can use instead of silently truncating", async () => {
    await expect(hashPassword("a".repeat(MAX_PASSWORD_BYTES + 1))).rejects.toBeInstanceOf(PasswordTooLongError);
  });
});
