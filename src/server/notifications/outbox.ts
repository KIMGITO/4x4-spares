import "server-only";
import { render } from "@react-email/render";
import { createElement } from "react";
import type { Notification } from "@/generated/prisma/client";
import { getDb } from "@/server/db";
import { sendEmail } from "@/server/email";
import { sendSms } from "@/server/sms";
import { EmailLayout } from "./email-layout";

/** After this many failures a message stays in the table with its last error, for staff to see. */
const MAX_ATTEMPTS = 5;
const DEFAULT_LIMIT = 20;
const ERROR_LENGTH = 300;

/**
 * Sends waiting messages: right after the change that queued them, and again from the scheduled job
 * for any that failed. Each one is claimed first, so two runs never send it twice.
 */
export async function sendPending(limit = DEFAULT_LIMIT): Promise<number> {
  const waiting = await getDb().notification.findMany({ where: { sentAt: null, attempts: { lt: MAX_ATTEMPTS } }, orderBy: { createdAt: "asc" }, take: limit });
  const results = await Promise.all(waiting.map(sendOne));
  return results.filter(Boolean).length;
}

async function sendOne(message: Notification): Promise<boolean> {
  const db = getDb();
  const { count } = await db.notification.updateMany({ where: { id: message.id, sentAt: null, attempts: message.attempts }, data: { attempts: { increment: 1 } } });
  if (count === 0) return false;
  try {
    await deliver(message);
    await db.notification.update({ where: { id: message.id }, data: { sentAt: new Date(), lastError: null } });
    return true;
  } catch (error) {
    await db.notification.update({ where: { id: message.id }, data: { lastError: String(error).slice(0, ERROR_LENGTH) } });
    return false;
  }
}

async function deliver({ channel, recipient, subject, text }: Notification): Promise<void> {
  if (channel === "sms") return sendSms({ to: recipient, text });
  const title = subject ?? "4x4 Parts Connect";
  await sendEmail({ to: recipient, subject: title, text, html: await render(createElement(EmailLayout, { subject: title, text })) });
}
