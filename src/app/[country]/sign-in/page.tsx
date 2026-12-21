import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { AuthHeading, GoogleButton, PhoneLink, ProtectedNote, SignInTabs, TermsNote } from "@/components/sign-in/auth-parts";
import { CreateAccountForm, EmailSignInForm } from "@/components/sign-in/sign-in-forms";
import { FormAlert, TextDivider } from "@/components/ui/notice";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { safeNextPath } from "@/lib/sign-in";
import { getCustomer } from "@/server/auth/customer";
import { googleConfigured } from "@/server/auth/index";
import { continueWithGoogle, createAccount, signInWithEmail } from "./actions";
import { withNext } from "./with-next";

type Props = PageProps<"/[country]/sign-in">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Sign in or create an account",
    description: "Sign in to track your orders, save your vehicles and check out faster.",
    path: paths(toCountryCode(country)).signIn,
    noindex: true,
  });
}

/** Sign in and Create account (screens 8, 9; C-04). Google first, then email, then phone (flows.md). */
export default function SignInPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={null}>
      <SignInContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const MESSAGES: Readonly<Record<string, { readonly tone: "error" | "success"; readonly text: string }>> = {
  google: { tone: "error", text: "Google sign-in did not finish. Try again, or use your email or phone number." },
  done: { tone: "success", text: "Your password has been changed. Sign in with the new one." },
};

async function SignInContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const query = await searchParams;
  const one = (value: string | string[] | undefined): string | undefined => (Array.isArray(value) ? value[0] : value);
  const next = safeNextPath(one(query.next), p.account);
  if (await getCustomer()) redirect(next);

  const creating = one(query.tab) === "create";
  const notice = MESSAGES[one(query.error) ?? ""] ?? MESSAGES[one(query.reset) ?? ""];
  const signInHref = withNext(p.signIn, next);
  const createHref = withNext(`${p.signIn}?tab=create`, next);

  return (
    <div className="flex flex-col gap-5">
      <SignInTabs active={creating ? "create" : "sign-in"} signInHref={signInHref} createHref={createHref} />
      <AuthHeading title={creating ? "Create your account" : "Welcome back"}>
        {creating ? "Save your vehicles, track orders and check out faster." : "Sign in to track orders and check out faster."}
      </AuthHeading>
      {notice ? <FormAlert tone={notice.tone}>{notice.text}</FormAlert> : null}
      {googleConfigured() ? (
        <>
          <GoogleButton action={continueWithGoogle.bind(null, country, next)} />
          <TextDivider>{creating ? "or create one with email" : "or sign in with email"}</TextDivider>
        </>
      ) : null}
      {creating ? (
        <CreateAccountForm action={createAccount.bind(null, country, next)} />
      ) : (
        <EmailSignInForm action={signInWithEmail.bind(null, country, next)} forgotHref={`${p.signIn}/forgot`} />
      )}
      <PhoneLink href={withNext(`${p.signIn}/phone`, next)} />
      <ProtectedNote />
      <TermsNote paths={p} />
    </div>
  );
}
