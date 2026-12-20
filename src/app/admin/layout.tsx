import type { Metadata } from "next";
import type { ReactElement } from "react";

/** Staff only: never indexed (also blocked in robots.txt). */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | 4x4 Parts Connect" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">): ReactElement {
  return <>{children}</>;
}
