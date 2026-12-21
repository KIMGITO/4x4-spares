import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { AccountCard, AccountHeading } from "@/components/account/account-heading";
import { PasswordForm, PhoneChangeForm } from "@/components/account/security-forms";
import { Button } from "@/components/ui/button";
import { GoogleMark } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { StatusTag } from "@/components/ui/tag";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { deviceLabel, isMobileDevice, maskEmail, maskPhone } from "@/lib/sign-in";
import { requireCustomer } from "@/server/auth/customer";
import { googleConfigured } from "@/server/auth/index";
import { getDevices, getSignInMethods } from "@/server/account/queries";
import { resendSignInCode } from "../../../sign-in/actions";
import { confirmPhoneChange, connectGoogle, savePassword, sendPhoneChangeCode, signOutDevice, signOutOtherDevices } from "../actions";

type Props = PageProps<"/[country]/account/security">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Login & security", description: "How you sign in, and the devices you are signed in on.", path: paths(toCountryCode(country)).security, noindex: true });
}

const LEAD = "How you sign in, and where you are signed in.";

const DATE = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

/** Login & security (screen 11, D-76): Google, password, phone for SMS sign-in, active devices. */
export default function SecurityPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="Login & security" lead={LEAD} />}>
      <Security params={params} />
    </Suspense>
  );
}

async function Security({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.security);
  const [methods, devices] = await Promise.all([getSignInMethods(customer.id), getDevices(customer.id)]);
  const others = devices.filter((device) => device.token !== customer.sessionToken);
  const current = devices.find((device) => device.token === customer.sessionToken);
  return (
    <>
      <AccountHeading title="Login & security" lead={LEAD} />
      {googleConfigured() || methods.google ? (
        <AccountCard title="Google account">
          <div className="flex flex-wrap items-center gap-3">
            <GoogleMark size={22} />
            <p className="min-w-0 flex-1 text-body-s text-gray-700">
              {methods.google ? `Signed in with Google${customer.email ? ` as ${maskEmail(customer.email)}` : ""}.` : "Sign in with one tap using your Google account."}
            </p>
            {methods.google ? (
              <StatusTag tone="green">Connected</StatusTag>
            ) : (
              <form action={connectGoogle.bind(null, country)}>
                <Button type="submit" variant="outline" size="sm">
                  Connect Google
                </Button>
              </form>
            )}
          </div>
        </AccountCard>
      ) : null}
      <AccountCard title={methods.password ? "Password" : "Set a password"}>
        {customer.email ? (
          <PasswordForm hasPassword={methods.password} action={savePassword.bind(null, country)} />
        ) : (
          <p className="text-body-s text-gray-500">Your account was made with your phone number, so you sign in with an SMS code. A password needs an email address.</p>
        )}
      </AccountCard>
      <AccountCard title="Phone for SMS sign-in">
        <p className="mb-4 text-body-s text-gray-700">
          {customer.phoneNumber ? (
            <>
              Codes are sent to <strong className="whitespace-nowrap text-black-900">{maskPhone(customer.phoneNumber)}</strong>.
            </>
          ) : (
            "Add your number to sign in with a 6-digit SMS code."
          )}
        </p>
        <PhoneChangeForm
          hasPhone={Boolean(customer.phoneNumber)}
          sendCode={sendPhoneChangeCode.bind(null, country)}
          confirm={confirmPhoneChange.bind(null, country)}
          resend={resendSignInCode}
        />
      </AccountCard>
      <AccountCard
        title="Active devices"
        action={
          others.length > 0 ? (
            <form action={signOutOtherDevices.bind(null, country)}>
              <button type="submit" className="text-body-s font-bold text-red-600 hover:text-red-700">
                Sign out everywhere else
              </button>
            </form>
          ) : null
        }
      >
        <ul className="divide-y divide-gray-200">
          {[...(current ? [current] : []), ...others].map((device) => (
            <li key={device.id} className="flex flex-wrap items-center gap-3 py-3">
              <Icon name={isMobileDevice(device.userAgent) ? "smartphone" : "laptop"} size={20} />
              <div className="min-w-0 flex-1">
                <p className="text-body font-bold">{deviceLabel(device.userAgent)}</p>
                <p className="text-label text-gray-500">
                  {device === current ? "This device" : `Last active ${DATE.format(device.updatedAt)}`}, signed in {DATE.format(device.createdAt)}
                </p>
              </div>
              {device === current ? null : (
                <form action={signOutDevice.bind(null, country, device.id)}>
                  <button type="submit" className="text-body-s font-bold text-black-900 hover:text-red-600">
                    Sign out
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </AccountCard>
    </>
  );
}
