import bcrypt from "bcryptjs";

/**
 * bcrypt password hashing (flows.md: "bcrypt or Argon2"; decision D-32).
 * bcryptjs is plain JavaScript, so it runs on Cloudflare Workers, which refuse to compile
 * WebAssembly at runtime (that ruled out Argon2 through hash-wasm).
 * Cost 11: above the OWASP minimum of 10, roughly 150 ms per hash.
 */
const COST = 11;

/** bcrypt ignores everything after 72 bytes; longer passwords are refused rather than silently cut. */
export const MAX_PASSWORD_BYTES = 72;

export class PasswordTooLongError extends Error {
  constructor() {
    super(`Passwords can be at most ${MAX_PASSWORD_BYTES} bytes.`);
    this.name = "PasswordTooLongError";
  }
}

export async function hashPassword(password: string): Promise<string> {
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) throw new PasswordTooLongError();
  return bcrypt.hash(password, COST);
}

export async function verifyPassword({ hash, password }: { readonly hash: string; readonly password: string }): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
