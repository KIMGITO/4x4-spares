import Link from "next/link";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** Page width: 1280px max with 32px side margins on desktop, 16px on mobile. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cn("mx-auto w-full max-w-content px-4 md:px-8", className)} {...props} />;
}

/** White card with a light border (radius 12). */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cn("rounded-md border border-gray-200 bg-white", className)} {...props} />;
}

interface SectionHeadingProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly action?: { readonly label: string; readonly href: string };
  /** Heading level; sections under the page H1 are H2. */
  readonly as?: "h2" | "h3";
  readonly className?: string;
}

/** "Featured products" + subtitle + "View all →". */
export function SectionHeading({ title, subtitle, action, as: Tag = "h2", className }: SectionHeadingProps): ReactElement {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div>
        <Tag className="font-display text-h2 font-extrabold">{title}</Tag>
        {subtitle ? <p className="mt-1 text-body-s text-gray-500">{subtitle}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="flex shrink-0 items-center gap-1 text-body-s font-bold text-red-600 hover:text-red-700">
          {action.label}
          <Icon name="chevronRight" size={16} strokeWidth={2.2} />
        </Link>
      ) : null}
    </div>
  );
}

interface IconTileProps {
  readonly icon: IconName;
  readonly className?: string;
}

/** Red icon on a soft red square (trust features, admin KPI cards). */
export function IconTile({ icon, className }: IconTileProps): ReactElement {
  return (
    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-sm bg-red-50 text-red-600", className)}>
      <Icon name={icon} size={22} />
    </span>
  );
}

interface FeatureTileProps {
  readonly icon: IconName;
  readonly title: string;
  readonly children?: ReactNode;
  readonly className?: string;
}

/** Trust feature card: "100% genuine parts / Japanese OEM & trusted brands". */
export function FeatureTile({ icon, title, children, className }: FeatureTileProps): ReactElement {
  return (
    <Card className={cn("flex items-center gap-3 p-4", className)}>
      <IconTile icon={icon} />
      <div>
        <p className="text-body-s font-bold">{title}</p>
        {children ? <p className="text-label text-gray-500">{children}</p> : null}
      </div>
    </Card>
  );
}
