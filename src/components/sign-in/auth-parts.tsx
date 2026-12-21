import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { GoogleMark } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { Notice } from "@/components/ui/notice";
import { cn } from "@/lib/cn";
import type { Paths } from "@/lib/paths";

/** "Sign in | Create account" switch at the top of the card (screen 8). Links, so it works without JavaScript. */
export function SignInTabs({ active, signInHref, createHref }: { readonly active: "sign-in" | "create"; readonly signInHref: string; readonly createHref: string }): ReactElement {
  const tab = (key: "sign-in" | "create", href: string, label: string): ReactElement => (
    <Link
      href={href}
      replace
      aria-current={active === key ? "page" : undefined}
      className={cn(
        "flex h-11 flex-1 items-center justify-center rounded-sm text-body font-semibold transition-colors duration-150",
        active === key ? "bg-white text-black-900 shadow-sm" : "text-gray-500 hover:text-black-900",
      )}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Sign in or create an account" className="flex gap-1 rounded-md bg-gray-100 p-1">
      {tab("sign-in", signInHref, "Sign in")}
      {tab("create", createHref, "Create account")}
    </nav>
  );
}

/** Page heading and the line under it. */
export function AuthHeading({ title, children }: { readonly title: string; readonly children?: ReactNode }): ReactElement {
  return (
    <div>
      <h1 className="font-display text-h2 font-extrabold text-black-900">{title}</h1>
      {children ? <p className="mt-1.5 text-body-s text-gray-500">{children}</p> : null}
    </div>
  );
}

/** Continue with Google: a plain form post to a server action, first sign-in option (flows.md). */
export function GoogleButton({ action }: { readonly action: () => Promise<void> }): ReactElement {
  return (
    <form action={action}>
      <button type="submit" className={cn(buttonVariants({ variant: "outline", size: "lg", block: true }), "border border-gray-300 font-semibold")}>
        <GoogleMark />
        Continue with Google
      </button>
    </form>
  );
}

/** "Use my phone number instead" (screens 8, 9). */
export function PhoneLink({ href }: { readonly href: string }): ReactElement {
  return (
    <Link href={href} className={buttonVariants({ variant: "outline", size: "lg", block: true })}>
      <Icon name="phone" size={18} />
      Use my phone number instead
    </Link>
  );
}

export function ProtectedNote(): ReactElement {
  return <Notice icon="lock">Your login is protected. We never see your Google password, and we will never ask for your M-Pesa PIN.</Notice>;
}

export function TermsNote({ paths }: { readonly paths: Paths }): ReactElement {
  return (
    <p className="text-center text-label text-gray-500">
      By continuing you agree to our{" "}
      <Link href={paths.legal("terms")} className="underline hover:text-black-900">
        Terms
      </Link>{" "}
      and{" "}
      <Link href={paths.legal("privacy")} className="underline hover:text-black-900">
        Privacy Policy
      </Link>
      .
    </p>
  );
}
