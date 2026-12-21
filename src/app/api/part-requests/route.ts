import { after } from "next/server";
import { fail } from "@/lib/action-result";
import { toCountryCode } from "@/lib/countries";
import { MAX_PHOTO_BYTES, MAX_PHOTOS } from "@/lib/schemas/part-request";
import { sendPending } from "@/server/notifications/outbox";
import { createPartRequest } from "@/server/part-requests/create";

const HTTP_FORBIDDEN = 403;
const HTTP_TOO_LARGE = 413;
/** All photos at full size, plus room for the text fields. */
const MAX_BODY_BYTES = (MAX_PHOTOS + 1) * MAX_PHOTO_BYTES;

/**
 * Request a part (screen 5). A route instead of a server action, because server actions
 * accept only small bodies for the whole site, and photos need more.
 */
export async function POST(request: Request): Promise<Response> {
  if (!sameSite(request)) return Response.json(fail("Send this form from our website."), { status: HTTP_FORBIDDEN });
  // A body without a stated size is refused too, so its size is known before it is read.
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_BODY_BYTES) return Response.json(fail(`Your photos are too large. Send up to ${MAX_PHOTOS}.`), { status: HTTP_TOO_LARGE });
  const form = await request.formData();
  const result = await createPartRequest(toCountryCode(String(form.get("country") ?? "")), form);
  if (result.ok) after(() => sendPending());
  return Response.json(result);
}

/** Server actions check this themselves; a route has to do it. */
function sameSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}
