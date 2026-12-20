import type { Metadata } from "next";
import type { ReactElement } from "react";
import { AdminPageHeader } from "@/components/layout/admin-shell";

export const metadata: Metadata = { title: "Overview" };

/** Phase 1 placeholder. The overview (A1) is built in Phase 5. */
export default function AdminOverviewPage(): ReactElement {
  return <AdminPageHeader title="Overview" subtitle="The admin overview is built in Phase 5." />;
}
