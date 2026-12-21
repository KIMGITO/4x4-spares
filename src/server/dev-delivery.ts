import "server-only";

/**
 * Without SMS or email keys, messages are written to the server log in development only (D-77),
 * so sign-in can be tried locally. In production a missing key is an error, never a silent log:
 * codes in a production log would let anyone with log access sign in as a customer.
 */
export function canLogInsteadOfSending(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}

export function logDelivery(channel: "SMS" | "Email", to: string, body: string): void {
  console.info(`[dev ${channel}] to ${to}\n${body}`);
}
