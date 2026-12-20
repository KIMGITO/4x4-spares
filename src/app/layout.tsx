import type { Metadata, Viewport } from "next";
import { Inter, Saira } from "next/font/google";
import type { ReactElement } from "react";
import "./globals.css";

/** Body and UI. */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** Headings and prices: ExtraBold 800 and Bold 700 (matches the logo). */
const saira = Saira({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-saira", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "4x4 Parts Connect", template: "%s | 4x4 Parts Connect" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: LayoutProps<"/">): ReactElement {
  return (
    <html lang="en" className={`${inter.variable} ${saira.variable}`}>
      <body>{children}</body>
    </html>
  );
}
