import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_PATHS } from "@/lib/paths";
import { getAuth } from "./index";
import { isStaffRole, ROLE_LABELS, type StaffRole } from "./permissions";

export interface StaffSession {
  readonly userId: string;
  readonly name: string;
  readonly role: StaffRole;
  readonly roleLabel: string;
}

/**
 * Every admin page and action calls this first (security check: server-side permission check).
 * Signed-out visitors and customers are sent to staff sign-in. Phase 5 adds: 2FA enrolment
 * required, 30-minute idle sign-out (A-05), and per-action permission checks (A-03).
 */
export async function requireStaff(): Promise<StaffSession> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  if (!session || !isStaffRole(role)) redirect(ADMIN_PATHS.signIn);
  return { userId: session.user.id, name: session.user.name, role, roleLabel: ROLE_LABELS[role] };
}
