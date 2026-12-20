import { type ReactElement, type ReactNode, Suspense } from "react";
import { ADMIN_NAV, AdminShell } from "@/components/layout/admin-shell";
import { COUNTRIES, DEFAULT_COUNTRY } from "@/lib/countries";
import { requireStaff } from "@/server/auth/guards";
import { getStoreSettings } from "@/server/store-settings";

/** Auto sign-out after 30 minutes idle (flows.md, Staff sign-in). Enforced in Phase 5. */
const IDLE_MINUTES = 30;

export default function ProtectedAdminLayout({ children }: LayoutProps<"/admin">): ReactElement {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100" />}>
      <StaffGate>{children}</StaffGate>
    </Suspense>
  );
}

/** Checks the staff session on the server before anything in the admin renders. */
async function StaffGate({ children }: { readonly children: ReactNode }): Promise<ReactElement> {
  const staff = await requireStaff();
  const settings = await getStoreSettings(DEFAULT_COUNTRY);
  return (
    <AdminShell
      storeName={settings.storeName}
      country={COUNTRIES[DEFAULT_COUNTRY]}
      staff={{ name: staff.name, role: staff.roleLabel }}
      nav={ADMIN_NAV}
      idleMinutes={IDLE_MINUTES}
    >
      {children}
    </AdminShell>
  );
}
