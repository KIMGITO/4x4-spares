import Link from "next/link";
import { Fragment, type ReactElement } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { cn } from "@/lib/cn";
import { absoluteUrl } from "@/lib/site-url";

export interface Crumb {
  readonly label: string;
  /** Omit for the current page (the last crumb). */
  readonly href?: string;
}

/** "Home › Shop › Brakes" with BreadcrumbList structured data (CLAUDE.md section 8). */
export function Breadcrumbs({ crumbs, className }: { readonly crumbs: readonly Crumb[]; readonly className?: string }): ReactElement {
  return (
    <nav aria-label="Breadcrumb" className={cn("py-4 text-body-s", className)}>
      <ol className="flex flex-wrap items-center gap-1 text-gray-500">
        {crumbs.map((crumb, index) => (
          <Fragment key={`${crumb.label}-${index}`}>
            {index > 0 ? <li aria-hidden>›</li> : null}
            <li>
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-red-600">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-black-900">
                  {crumb.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.label,
            ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
          })),
        }}
      />
    </nav>
  );
}
