/**
 * Outgoing SMS (sign-in codes, order updates). Africa's Talking is wired in Phase 3;
 * until its keys are set, sending fails loudly instead of pretending to succeed.
 */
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

export async function sendSms(_message: SmsMessage): Promise<void> {
  const configured = Boolean(process.env.AFRICASTALKING_API_KEY && process.env.AFRICASTALKING_USERNAME);
  if (!configured) throw new SmsNotConfiguredError();
  // Phase 3: POST to Africa's Talking messaging API with the sender ID.
  throw new SmsNotConfiguredError();
}
