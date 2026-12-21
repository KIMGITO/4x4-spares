import type { Metadata, Viewport } from "next";
import { Inter, Saira } from "next/font/google";
import type { ReactElement } from "react";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

/** Body and UI. */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** Headings and prices: ExtraBold 800 and Bold 700 (matches the logo). */
const saira = Saira({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-saira", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "4x4 Parts Connect", template: "%s | 4x4 Parts Connect" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  // The store has one light design: asks phone browsers not to recolour it in their dark mode (D-92).
  colorScheme: "only light",
};

export default function RootLayout({ children }: LayoutProps<"/">): ReactElement {
  return (
    <html lang="en" className={`${inter.variable} ${saira.variable}`}>
      <body>{children}</body>
    </html>
  );
}
