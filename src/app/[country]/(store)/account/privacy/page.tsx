import type { Metadata } from "next";
import Link from "next/link";
import { type ReactElement, Suspense } from "react";
import { AccountCard, AccountHeading } from "@/components/account/account-heading";
import { DeleteAccountForm, ProfileForm } from "@/components/account/privacy-forms";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { maskPhone } from "@/lib/sign-in";
import { requireCustomer } from "@/server/auth/customer";
import { deleteAccount, updateProfile } from "../actions";

type Props = PageProps<"/[country]/account/privacy">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Privacy", description: "Download, correct or delete your data.", path: paths(toCountryCode(country)).privacy, noindex: true });
}

const LEAD = "Your rights under Kenya's Data Protection Act: see, correct or delete your data.";

/** Privacy (flows.md, Data protection duties): download my data, correct my data, delete my account. */
export default function PrivacyPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="Privacy" lead={LEAD} />}>
      <Privacy params={params} />
    </Suspense>
  );
}

async function Privacy({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.privacy);
  return (
    <>
      <AccountHeading title="Privacy" lead={LEAD} />
      <AccountCard title="Your details">
        <dl className="mb-5 grid gap-x-6 gap-y-2 text-body-s sm:grid-cols-[auto_1fr]">
          <dt className="text-gray-500">Email</dt>
          <dd className="font-semibold">{customer.email ?? "None"}</dd>
          <dt className="text-gray-500">Phone</dt>
          <dd className="font-semibold">
            {customer.phoneNumber ? maskPhone(customer.phoneNumber) : "None"}{" "}
            <Link href={p.security} className="ml-2 font-bold text-red-600 hover:text-red-700">
              Change
            </Link>
          </dd>
        </dl>
        <ProfileForm name={customer.name} action={updateProfile.bind(null, country)} />
      </AccountCard>
      <AccountCard title="Download my data">
        <p className="mb-4 text-body-s text-gray-700">A file with everything we keep about you: your details, sign-in methods, devices, garage, wishlist and addresses.</p>
        {/* A plain link: the browser downloads the JSON file. */}
        <a href="/api/account/export" download className={buttonVariants({ variant: "outline", size: "md" })}>
          <Icon name="download" size={18} />
          Download my data
        </a>
      </AccountCard>
      <AccountCard title="Delete my account">
        <p className="mb-4 text-body-s text-gray-700">
          This removes your account, garage, wishlist, saved addresses and newsletter signup, and signs you out everywhere. It cannot be undone. Read how we handle data in our{" "}
          <Link href={p.legal("privacy")} className="font-bold underline">
            Privacy Policy
          </Link>
          .
        </p>
        <DeleteAccountForm action={deleteAccount.bind(null, country)} />
      </AccountCard>
    </>
  );
}
