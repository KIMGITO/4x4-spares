import "server-only";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { CATALOGUE_TAG } from "@/server/catalogue/queries";
import { sendPending } from "@/server/notifications/outbox";

/** Once the answer has gone out: sends the queued messages and refreshes stock on the shop pages. */
export function afterPayment(): void {
  revalidateTag(CATALOGUE_TAG, "max");
  after(async () => {
    await sendPending();
  });
}
