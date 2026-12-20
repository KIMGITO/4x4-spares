import type { ReactElement } from "react";

/**
 * Structured data block. "<" is escaped so text inside the data (product names, reviews)
 * can never close the script tag.
 */
export function JsonLd({ data }: { readonly data: Readonly<Record<string, unknown>> }): ReactElement {
  // Matches every "<": "</script>" becomes "</script>"; text without "<" is unchanged.
  // https://regex101.com/?regex=%3C&testString=%3C%2Fscript%3E
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
