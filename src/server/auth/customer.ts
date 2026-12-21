import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { CountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { getAuth, PHONE_ONLY_EMAIL_DOMAIN } from "./index";

export interface Customer {
  readonly id: string;
  readonly name: string;
  /** Undefined for accounts created by phone sign-in until they add one. */
  readonly email?: string;
  readonly phoneNumber?: string;
  readonly sessionToken: string;
}

/** The signed-in visitor, or null. Read on every request; never cached. */
export async function getCustomer(): Promise<Customer | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { user } = session;
  return {
    id: user.id,
    name: user.name,
    email: isRealEmail(user.email) ? user.email : undefined,
    phoneNumber: user.phoneNumber ?? undefined,
    sessionToken: session.session.token,
  };
}

/**
 * Every My account page and action calls this first (security check: customers see only their
 * own data). Signed-out visitors go to sign-in and come back to `returnTo` afterwards.
 */
export async function requireCustomer(country: CountryCode, returnTo: string): Promise<Customer> {
  const customer = await getCustomer();
  if (!customer) redirect(`${paths(country).signIn}?next=${encodeURIComponent(returnTo)}`);
  return customer;
}

/** False for the placeholder address given to phone-only accounts. */
export function isRealEmail(email: string | null | undefined): email is string {
  return Boolean(email) && !email?.endsWith(`@${PHONE_ONLY_EMAIL_DOMAIN}`);
}
