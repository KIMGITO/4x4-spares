import { timingSafeEqual } from "node:crypto";
import { runScheduled } from "@/server/scheduled";

const HTTP_UNAUTHORIZED = 401;

/** Called every five minutes by the Cloudflare Cron Trigger (cloudflare/worker.mjs), and by nobody else. */
export async function POST(request: Request): Promise<Response> {
  if (!authorised(request.headers.get("authorization"))) return new Response("Unauthorized", { status: HTTP_UNAUTHORIZED });
  return Response.json(await runScheduled());
}

function authorised(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const [given, expected] = [Buffer.from(header), Buffer.from(`Bearer ${secret}`)];
  return given.length === expected.length && timingSafeEqual(given, expected);
}
