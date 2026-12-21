import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ReactElement, type ReactNode, Suspense } from "react";
import { PayPanel } from "@/components/checkout/pay-panel";
import { DeclineQuote } from "@/components/checkout/decline-quote";
import { OrderItems } from "@/components/orders/order-items";
import { PriceSummary } from "@/components/orders/price-summary";
import { Logo } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FormAlert } from "@/components/ui/notice";
import { type CountryCode, COUNTRIES, toCountryCode } from "@/lib/countries";
import { firstName } from "@/lib/account-summary";
import { priceRows } from "@/lib/orders/price-rows";
import { QUOTE_VALID_HOURS, quoteOpen } from "@/lib/orders/quote";
import { quoteNumber } from "@/lib/orders/status";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { arrivalText, isPaid, orderCharges } from "@/server/orders/order-data";
import { paystackConfigured } from "@/server/payments/paystack";
import { PAYMENT_UNAVAILABLE } from "@/server/payments/start";
import { getQuote, type QuoteRecord } from "@/server/quotes/queries";
import { getStoreSettings } from "@/server/store-settings";
import { connection } from "next/server";

type Props = PageProps<"/[country]/quote/[token]">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  // The link is private: the token stays out of the canonical address.
  return { ...pageMetadata({ title: "Your quote", description: "See the full price, then pay or decline.", path: paths(toCountryCode(country)).home, noindex: true }), referrer: "no-referrer" };
}

/** Pay or decline a quote (screen 13). No sign-in: the link was sent only to the customer. */
export default async function QuotePage({ params }: Props): Promise<ReactElement> {
  const { country: code } = await params;
  const country = toCountryCode(code);
  const settings = await getStoreSettings(country);
  return (
    <div className="min-h-dvh bg-white md:bg-gray-100">
      <header className="flex h-[68px] items-center justify-center border-b border-gray-200 bg-white">
        <Logo storeName={settings.storeName} height={40} href={paths(country).home} />
      </header>
      <main className="mx-auto w-full max-w-[560px] px-5 py-6 md:my-8 md:rounded-md md:border md:border-gray-200 md:bg-white md:p-8">
        <Suspense fallback={<div className="min-h-[500px]" aria-busy="true" />}>
          <Quote params={params} country={country} />
        </Suspense>
        <a href={whatsappHref(settings, "Question about my quote")} className="mt-6 flex items-center justify-center gap-2 text-body-s font-bold text-green-700">
          <Icon name="whatsapp" size={16} />
          Questions? Chat with us
        </a>
      </main>
    </div>
  );
}

async function Quote({ params, country }: Pick<Props, "params"> & { readonly country: CountryCode }): Promise<ReactElement> {
  await connection();
  const { token } = await params;
  const quote = await getQuote(country, token);
  if (!quote) notFound();
  const { order } = quote;
  const p = paths(country);
  const open = order.status === "awaiting_approval" && quoteOpen(quote, new Date());
  return (
    <>
      <h1 className="font-display text-h2 font-extrabold">Quote for your request</h1>
      <p className="mt-1 mb-4 text-body-s text-gray-500">
        Request {quoteNumber(quote.seq)}
        {order.contactName ? `, for ${firstName(order.contactName)}` : ""}
      </p>
      <OrderItems items={order.lines} />
      {quote.note ? <p className="mb-3 text-body-s text-gray-700">{quote.note}</p> : null}
      <PriceSummary rows={priceRows(orderCharges(order))} totalMinor={order.totalMinor} arrives={arrivalText(order)} />
      <div className="mt-6">{open ? <OpenQuote quote={quote} country={country} /> : <ClosedQuote quote={quote} trackPath={p.track(order.trackingToken)} requestPath={p.requestPart} />}</div>
    </>
  );
}

function OpenQuote({ quote, country }: { readonly quote: QuoteRecord; readonly country: CountryCode }): ReactElement {
  const { order, token, expiresAt } = quote;
  const validUntil = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: COUNTRIES[country].timeZone }).format(expiresAt);
  return (
    <div className="flex flex-col gap-3">
      {paystackConfigured() ? (
        <PayPanel country={country} payable={{ kind: "quote", token }} totalMinor={order.totalMinor} paidPath={paths(country).track(order.trackingToken)} resume={order.payments.length > 0} />
      ) : (
        <FormAlert tone="error">{PAYMENT_UNAVAILABLE}</FormAlert>
      )}
      <DeclineQuote country={country} token={token} />
      <p className="text-center text-label text-gray-500">Nothing has been charged. This quote is valid until {validUntil}. Refunds after payment follow our Returns &amp; Refunds terms.</p>
    </div>
  );
}

function ClosedQuote({ quote, trackPath, requestPath }: { readonly quote: QuoteRecord; readonly trackPath: string; readonly requestPath: string }): ReactElement {
  const { status } = quote.order;
  if (isPaid(status)) {
    return (
      <Closed title="This quote is paid" action={<ButtonLink href={trackPath}>Track your order</ButtonLink>}>
        Thank you. We message you at every step.
      </Closed>
    );
  }
  const again = (
    <ButtonLink href={requestPath} variant="outline">
      Request a part
    </ButtonLink>
  );
  if (status === "declined") {
    return (
      <Closed title="You declined this quote" action={again}>
        The request is closed and nothing was charged.
      </Closed>
    );
  }
  return (
    <Closed title="This quote has expired" action={again}>
      Quotes are valid for {QUOTE_VALID_HOURS} hours. Nothing was charged. Send a new request if you still need the part.
    </Closed>
  );
}

function Closed({ title, children, action }: { readonly title: string; readonly children: ReactNode; readonly action: ReactNode }): ReactElement {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-5" role="status">
      <p className="text-body font-bold">{title}</p>
      <p className="text-body-s text-gray-700">{children}</p>
      {action}
    </div>
  );
}
