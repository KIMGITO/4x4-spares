import "server-only";
import { canLogInsteadOfSending, logDelivery } from "./dev-delivery";

/** Outgoing SMS (sign-in codes, order updates) through Africa's Talking. */
export interface SmsMessage {
  /** E.164 number, e.g. "+254712345678". */
  readonly to: string;
  readonly text: string;
}

export class SmsNotConfiguredError extends Error {
  constructor() {
    super("SMS is not configured: set AFRICASTALKING_USERNAME, AFRICASTALKING_API_KEY and AFRICASTALKING_SENDER_ID.");
    this.name = "SmsNotConfiguredError";
  }
}

export class SmsFailedError extends Error {
  constructor(detail: string) {
    super(`Africa's Talking did not accept the SMS: ${detail}`);
    this.name = "SmsFailedError";
  }
}

/** The sandbox account ("sandbox") has its own address and only reaches the simulator. */
const SANDBOX_USERNAME = "sandbox";
const LIVE_URL = "https://api.africastalking.com/version1/messaging";
const SANDBOX_URL = "https://api.sandbox.africastalking.com/version1/messaging";

interface AfricasTalkingReply {
  readonly SMSMessageData?: { readonly Message?: string; readonly Recipients?: readonly { readonly status?: string }[] };
}

export function smsConfigured(): boolean {
  return Boolean(process.env.AFRICASTALKING_USERNAME && process.env.AFRICASTALKING_API_KEY);
}

export async function sendSms({ to, text }: SmsMessage): Promise<void> {
  const username = process.env.AFRICASTALKING_USERNAME;
  const apiKey = process.env.AFRICASTALKING_API_KEY;
  if (!username || !apiKey) {
    if (canLogInsteadOfSending()) return logDelivery("SMS", to, text);
    throw new SmsNotConfiguredError();
  }
  const body = new URLSearchParams({ username, to, message: text });
  const senderId = process.env.AFRICASTALKING_SENDER_ID;
  if (senderId) body.set("from", senderId);
  const response = await fetch(username === SANDBOX_USERNAME ? SANDBOX_URL : LIVE_URL, {
    method: "POST",
    headers: { apiKey, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new SmsFailedError(`HTTP ${response.status}`);
  const reply = (await response.json()) as AfricasTalkingReply;
  const status = reply.SMSMessageData?.Recipients?.[0]?.status;
  if (status !== "Success") throw new SmsFailedError(status ?? reply.SMSMessageData?.Message ?? "no recipient");
}
