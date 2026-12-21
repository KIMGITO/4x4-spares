import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { AuthHeading } from "@/components/sign-in/auth-parts";
import { VerifyCodeForm } from "@/components/sign-in/verify-code-form";
import { IconTile } from "@/components/ui/layout";
import { Notice } from "@/components/ui/notice";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { maskPhone, safeNextPath, SMS_CODE_LENGTH } from "@/lib/sign-in";
import { resendSignInCode, verifySignInCode } from "../actions";
import { PENDING_PHONE_COOKIE } from "../pending-phone";
import { withNext } from "../with-next";

type Props = PageProps<"/[country]/sign-in/verify">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Enter your code",
    description: "Enter the 6-digit code we sent you by SMS.",
    path: `${paths(toCountryCode(country)).signIn}/verify`,
    noindex: true,
  });
}

/** Phone + SMS code, step 2 (screen 10; C-05, C-06). */
export default function VerifyCodePage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={null}>
      <VerifyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const raw = (await searchParams).next;
  const next = safeNextPath(Array.isArray(raw) ? raw[0] : raw, p.account);
  const phone = (await cookies()).get(PENDING_PHONE_COOKIE)?.value;
  if (!phone) redirect(withNext(`${p.signIn}/phone`, next));
  return (
    <div className="flex flex-col gap-5">
      <IconTile icon="phone" className="size-16 rounded-md" />
      <AuthHeading title="Enter your code">
        We sent a {SMS_CODE_LENGTH}-digit code by SMS to <strong className="font-bold whitespace-nowrap text-black-900">{maskPhone(phone)}</strong>
      </AuthHeading>
      <VerifyCodeForm verify={verifySignInCode.bind(null, country, next)} resend={resendSignInCode} />
      <Notice icon="shieldCheck">Never share this code. 4x4 Parts Connect staff will never ask for it.</Notice>
      <p className="text-center text-body-s">
        <Link href={withNext(`${p.signIn}/phone`, next)} className="font-bold text-red-600 hover:text-red-700">
          Use a different number
        </Link>
      </p>
    </div>
  );
}
