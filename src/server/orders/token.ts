const TOKEN_BYTES = 32;

/** Unguessable value for tracking and quote links: 32 random bytes, safe in a URL. */
export function newToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(TOKEN_BYTES))).toString("base64url");
}
