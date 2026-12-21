import type { Metadata } from "next";
import Link from "next/link";
import { type ReactElement, Suspense } from "react";
import { AuthHeading, TermsNote } from "@/components/sign-in/auth-parts";
import { PhoneForm } from "@/components/sign-in/sign-in-forms";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { safeNextPath } from "@/lib/sign-in";
import { sendSignInCode } from "../actions";
import { withNext } from "../with-next";

type Props = PageProps<"/[country]/sign-in/phone">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Sign in with your phone",
    description: "Sign in with a 6-digit code sent to your Kenyan mobile number.",
    path: `${paths(toCountryCode(country)).signIn}/phone`,
    noindex: true,
  });
}

/** Phone + SMS code, step 1 (flows.md, Sign in step 3). */
export default function PhoneSignInPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={null}>
      <PhoneContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PhoneContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const raw = (await searchParams).next;
  const next = safeNextPath(Array.isArray(raw) ? raw[0] : raw, p.account);
  return (
    <div className="flex flex-col gap-5">
      <AuthHeading title="Sign in with your phone">We will text you a 6-digit code. No password needed; a new number creates an account.</AuthHeading>
      <PhoneForm action={sendSignInCode.bind(null, country, next)} />
      <p className="text-center text-body-s text-gray-700">
        <Link href={withNext(p.signIn, next)} className="font-bold text-red-600 hover:text-red-700">
          Use Google or email instead
        </Link>
      </p>
      <TermsNote paths={p} />
    </div>
  );
}
