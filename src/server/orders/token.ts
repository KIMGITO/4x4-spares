const TOKEN_BYTES = 16;

/** Unguessable value for tracking and quote links: 16 random bytes (128 bits), safe in a URL and short enough for an SMS. */
export function newToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(TOKEN_BYTES))).toString("base64url");
}
