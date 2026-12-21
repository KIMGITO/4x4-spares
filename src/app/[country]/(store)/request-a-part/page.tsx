import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { type ReactElement, Suspense } from "react";
import { Breadcrumbs } from "@/components/catalogue/breadcrumbs";
import { PartRequestForm } from "@/components/forms/part-request-form";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, Container } from "@/components/ui/layout";
import { Notice } from "@/components/ui/notice";
import { type CountryCode, toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { getDeliveryTowns } from "@/server/account/queries";
import { turnstileMode } from "@/server/part-requests/turnstile";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/request-a-part">;

const NEXT_STEPS = [
  "We check your chassis number and find the exact part.",
  "You get the price, photos and delivery time.",
  "Pay on our website with M-Pesa or card, and we deliver to your town.",
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({
    title: "Request a 4x4 part in Kenya",
    description: "Can't find a part for your 4x4? Send your vehicle, chassis number and photos. We reply with the price, photos and delivery time.",
    path: paths(toCountryCode(country)).requestPart,
  });
}

/** Request a part (screen 5). */
export default function RequestPartPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<Container className="min-h-[1000px]" aria-busy="true" />}>
      <RequestPart params={params} />
    </Suspense>
  );
}

async function RequestPart({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const settings = await getStoreSettings(country);
  return (
    <Container className="pb-12">
      <Breadcrumbs crumbs={[{ label: "Home", href: paths(country).home }, { label: "Request a part" }]} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-5 md:p-10">
          <p className="text-overline font-bold text-red-600 uppercase">Request a part</p>
          <h1 className="mt-2 font-display text-h2 font-extrabold md:text-h1">Can&apos;t find it? We&apos;ll source it.</h1>
          <p className="mt-2 mb-8 text-body text-gray-500">Tell us your vehicle and the part. We&apos;ll reply with price, photos and delivery time.</p>
          <Suspense fallback={<div className="min-h-[800px]" aria-busy="true" />}>
            <RequestForm country={country} replyHours={settings.replyHours} />
          </Suspense>
        </Card>
        <aside className="flex flex-col gap-4">
          <section className="rounded-md bg-black-900 p-6 text-white">
            <h2 className="font-display text-h3 font-bold">Have a question first?</h2>
            <p className="mt-2 mb-4 text-body-s text-gray-300">Ask us on WhatsApp. To get a price, send this form and we reply with a quote or a product link.</p>
            <a href={whatsappHref(settings, "Question about a part")} className={buttonVariants({ variant: "whatsapp", block: true })}>
              <Icon name="whatsapp" size={16} />
              Chat on WhatsApp
            </a>
          </section>
          <Card className="p-6">
            <h2 className="text-body font-bold">What happens next</h2>
            <ol className="mt-3 flex flex-col gap-4">
              {NEXT_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3 text-body-s text-gray-700">
                  <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-50 font-bold text-red-600">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>
          <Image src="/sample/warehouse.webp" alt="Shelves of 4x4 parts in a warehouse" width={720} height={400} sizes="(min-width: 1024px) 360px, 100vw" className="h-50 w-full rounded-md object-cover" />
        </aside>
      </div>
    </Container>
  );
}

/** Rendered per visit, so the Turnstile keys are read from the running Worker and not from the build. */
async function RequestForm({ country, replyHours }: { readonly country: CountryCode; readonly replyHours: number | null }): Promise<ReactElement> {
  await connection();
  if (turnstileMode() === "closed") return <Notice icon="message">This form is not open yet. Ask us on WhatsApp and we will help you find the part.</Notice>;
  return <PartRequestForm country={country} towns={await getDeliveryTowns(country)} turnstileKey={process.env.TURNSTILE_SITE_KEY || null} replyHours={replyHours} />;
}
