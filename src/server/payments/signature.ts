import "server-only";

const encoder = new TextEncoder();
const HEX_RADIX = 16;
/** Exactly 128 hex characters: a SHA-512 digest. */
const SHA512_HEX_LENGTH = 128;

function fromHex(hex: string): Uint8Array<ArrayBuffer> | null {
  // Matches "0aF9"; rejects "zz" and "". https://regex101.com/?regex=%5E%5B%5Cda-f%5D%2B%24&testString=0aF9
  if (hex.length !== SHA512_HEX_LENGTH || !/^[\da-f]+$/i.test(hex)) return null;
  return Uint8Array.from({ length: hex.length / 2 }, (_, index) => Number.parseInt(hex.slice(index * 2, index * 2 + 2), HEX_RADIX));
}

/** True when `header` (x-paystack-signature) is Paystack's HMAC-SHA512 of the raw body. crypto.subtle.verify compares in constant time. */
export async function validSignature(rawBody: string, header: string | null, secret: string): Promise<boolean> {
  const signature = header ? fromHex(header) : null;
  if (!signature || !secret) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, signature, encoder.encode(rawBody));
}
