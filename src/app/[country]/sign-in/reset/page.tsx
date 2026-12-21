import type { Metadata } from "next";
import Link from "next/link";
import { type ReactElement, Suspense } from "react";
import { AuthHeading } from "@/components/sign-in/auth-parts";
import { ResetPasswordForm } from "@/components/sign-in/sign-in-forms";
import { FormAlert } from "@/components/ui/notice";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { resetPassword } from "../actions";

type Props = PageProps<"/[country]/sign-in/reset">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Choose a new password", description: "Choose a new password for your account.", path: `${paths(toCountryCode(country)).signIn}/reset`, noindex: true });
}

/** Opened from the reset email; Better Auth adds ?token= (or ?error=INVALID_TOKEN). */
export default function ResetPasswordPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={null}>
      <ResetContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw;
  return (
    <div className="flex flex-col gap-5">
      <AuthHeading title="Choose a new password">You will be signed out on your other devices.</AuthHeading>
      {token ? (
        <ResetPasswordForm action={resetPassword.bind(null, country, token)} />
      ) : (
        <FormAlert tone="error">This link is no longer valid. Ask for a new one.</FormAlert>
      )}
      <p className="text-center text-body-s">
        <Link href={token ? p.signIn : `${p.signIn}/forgot`} className="font-bold text-red-600 hover:text-red-700">
          {token ? "Back to sign in" : "Send a new link"}
        </Link>
      </p>
    </div>
  );
}
