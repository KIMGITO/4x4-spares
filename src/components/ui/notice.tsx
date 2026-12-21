import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

interface NoticeProps {
  readonly icon: IconName;
  readonly children: ReactNode;
  readonly className?: string;
}

/** Quiet grey box with a small icon: "Your login is protected...", "Never share this code..." (screens 8, 10). */
export function Notice({ icon, children, className }: NoticeProps): ReactElement {
  return (
    <div className={cn("flex items-start gap-3 rounded-sm border border-gray-200 bg-gray-50 px-4 py-3 text-label text-gray-700", className)}>
      <Icon name={icon} size={16} className="mt-px text-green-700" />
      <div>{children}</div>
    </div>
  );
}

interface FormAlertProps {
  readonly tone: "error" | "success";
  readonly children: ReactNode;
  readonly className?: string;
}

/** Result of a form: what went wrong, or what happens next. Announced to screen readers. */
export function FormAlert({ tone, children, className }: FormAlertProps): ReactElement {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-sm px-4 py-3 text-body-s",
        tone === "error" ? "bg-red-50 text-red-700" : "border border-green-200 bg-green-50 text-green-700",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Line with words in the middle: "or sign in with email" (screen 8). */
export function TextDivider({ children, className }: { readonly children: ReactNode; readonly className?: string }): ReactElement {
  return (
    <div className={cn("flex items-center gap-3 text-label text-gray-500", className)}>
      <span className="h-px flex-1 bg-gray-200" />
      {children}
      <span className="h-px flex-1 bg-gray-200" />
    </div>
  );
}
