import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";
import { AuthHeading } from "@/components/sign-in/auth-parts";
import { ForgotPasswordForm } from "@/components/sign-in/sign-in-forms";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { requestPasswordReset } from "../actions";

type Props = PageProps<"/[country]/sign-in/forgot">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Forgot your password",
    description: "Get a link by email to choose a new password.",
    path: `${paths(toCountryCode(country)).signIn}/forgot`,
    noindex: true,
  });
}

/** Forgot password: a reset link by email (flows.md, Sign in step 2). */
export default async function ForgotPasswordPage({ params }: Props): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  return (
    <div className="flex flex-col gap-5">
      <AuthHeading title="Forgot your password?">Enter your email and we will send you a link to choose a new one.</AuthHeading>
      <ForgotPasswordForm action={requestPasswordReset.bind(null, country)} />
      <p className="text-center text-body-s">
        <Link href={p.signIn} className="font-bold text-red-600 hover:text-red-700">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
