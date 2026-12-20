import { getAuth } from "@/server/auth";

/** Better Auth endpoints (sign-in, sessions, 2FA). Built per request; see getAuth. */
export async function GET(request: Request): Promise<Response> {
  return (await getAuth()).handler(request);
}

export async function POST(request: Request): Promise<Response> {
  return (await getAuth()).handler(request);
}
