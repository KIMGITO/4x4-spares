"use server";

import { z } from "zod";
import { getCustomer } from "@/server/auth/customer";
import { getDb } from "@/server/db";

const updatesSchema = z.object({ sms: z.boolean(), email: z.boolean() });

/** Which channels get this order's updates. Only the order's own customer can change it. */
export async function setOrderUpdates(orderId: unknown, input: unknown): Promise<boolean> {
  const customer = await getCustomer();
  const [id, updates] = [z.uuid().safeParse(orderId), updatesSchema.safeParse(input)];
  if (!customer || !id.success || !updates.success) return false;
  const { count } = await getDb().order.updateMany({ where: { id: id.data, userId: customer.id }, data: { notifySms: updates.data.sms, notifyEmail: updates.data.email } });
  return count === 1;
}
