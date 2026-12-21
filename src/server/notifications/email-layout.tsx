import type { CSSProperties, ReactElement } from "react";
import { siteUrl } from "@/lib/site-url";

/** Email clients do not read stylesheets, so the design tokens used here are repeated as inline values. */
const FONT = "Inter, Arial, sans-serif";
const page: CSSProperties = { margin: 0, padding: "24px 12px", backgroundColor: "#F3F4F6", fontFamily: FONT, color: "#374151", fontSize: 16, lineHeight: "24px" };
const card: CSSProperties = { maxWidth: 560, margin: "0 auto", backgroundColor: "#FFFFFF", border: "1px solid #D1D5DB", borderRadius: 12, padding: 24 };
const heading: CSSProperties = { margin: "16px 0", color: "#141414", fontSize: 20, lineHeight: "26px" };

const LOGO = { width: 124, height: 77 } as const;

/** One layout for every order email: logo, subject and the message's paragraphs, with links clickable. */
export function EmailLayout({ subject, text }: { readonly subject: string; readonly text: string }): ReactElement {
  return (
    <html lang="en">
      <body style={page}>
        <div style={card}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not work in email */}
          <img src={`${siteUrl()}/brand/logo-email.png`} alt="4x4 Parts Connect" width={LOGO.width} height={LOGO.height} />
          <h1 style={heading}>{subject}</h1>
          {text.split("\n\n").map((paragraph) => (
            <p key={paragraph} style={{ margin: "0 0 16px", whiteSpace: "pre-line" }}>
              {withLinks(paragraph)}
            </p>
          ))}
        </div>
      </body>
    </html>
  );
}

function withLinks(paragraph: string): readonly (string | ReactElement)[] {
  // Splits "Track: https://site.co/ke/track/x" around the address; text without one stays whole.
  // https://regex101.com/?regex=%28https%3F%3A%5C%2F%5C%2F%5CS%2B%29&testString=Track%3A%20https%3A%2F%2Fsite.co%2Fke
  return paragraph.split(/(https?:\/\/\S+)/).map((part) =>
    part.startsWith("http") ? (
      <a key={part} href={part} style={{ color: "#E1000B", fontWeight: 700 }}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}
