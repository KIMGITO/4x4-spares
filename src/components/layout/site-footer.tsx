import Link from "next/link";
import type { ReactElement } from "react";
import { Logo, PaymentLogos } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Container } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import type { Paths } from "@/lib/paths";
import { type StoreSettings, whatsappHref } from "@/lib/store-settings";

interface FooterLink {
  readonly label: string;
  readonly href: string;
}

interface SiteFooterProps {
  readonly settings: StoreSettings;
  readonly paths: Paths;
  /** "Shop" column: top makes and categories from the catalogue. */
  readonly shopLinks: readonly FooterLink[];
  readonly year: number;
}

/**
 * Red "Can't find your part?" band, then the black footer (screens 1, 6).
 * The band sends quotes to Request a part; WhatsApp is for questions only (decisions D-02, D-21).
 */
export function SiteFooter({ settings, paths, shopLinks, year }: SiteFooterProps): ReactElement {
  const help: readonly FooterLink[] = [
    { label: "Request a part", href: paths.requestPart },
    { label: "Delivery & shipping", href: paths.legal("shipping") },
    { label: "Track order", href: paths.track },
    { label: "Returns", href: paths.legal("returns") },
    { label: "FAQs", href: paths.faqs },
  ];
  const company: readonly FooterLink[] = [
    { label: "About us", href: paths.about },
    { label: "Blog & guides", href: paths.blog },
    { label: "Contact", href: paths.contact },
  ];
  const legal: readonly FooterLink[] = [
    { label: "Terms", href: paths.legal("terms") },
    { label: "Privacy", href: paths.legal("privacy") },
    { label: "Returns", href: paths.legal("returns") },
    // Phase 7: this becomes the button that reopens the cookie settings panel (flows: consent step 4).
    { label: "Cookie settings", href: paths.legal("cookies") },
  ];
  const columns: readonly FooterColumnData[] = [
    { title: "Shop", links: shopLinks },
    { title: "Help", links: help },
    { title: "Company", links: company },
  ];
  return (
    <footer>
      <SourcingBand settings={settings} paths={paths} />
      <div className="bg-black-950 text-body-s text-gray-400">
        <Container className="hidden justify-between gap-12 pt-13 pb-10 md:flex">
          <div className="max-w-[330px]">
            <Logo storeName={settings.storeName} tone="white" height={84} />
            {settings.tagline ? <p className="mt-4 font-bold text-white">{settings.tagline}</p> : null}
            <p className={settings.tagline ? "mt-2 mb-5 leading-relaxed" : "mt-4 mb-5 leading-relaxed"}>{settings.footerBlurb}</p>
            <PaymentNote />
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="font-bold text-white">{column.title}</p>
              <FooterLinks links={column.links} className="mt-2.5" />
            </nav>
          ))}
          <div className="w-[300px]">
            <NewsletterForm />
            <ContactLinks settings={settings} className="mt-4" />
          </div>
        </Container>

        {/* Mobile: the same content, link groups folded so the page stays short. Works without JavaScript. */}
        <Container className="flex flex-col gap-6 py-8 md:hidden">
          <div className="flex flex-col items-center gap-3 text-center">
            <Logo storeName={settings.storeName} tone="white" height={56} />
            {settings.tagline ? <p className="font-bold text-white">{settings.tagline}</p> : null}
            <p className="leading-relaxed">{settings.footerBlurb}</p>
          </div>
          <div className="border-y border-black-800">
            {columns.map((column) => (
              <details key={column.title} className="group border-b border-black-800 last:border-b-0">
                <summary className="flex h-12 cursor-pointer items-center justify-between font-bold text-white">
                  {column.title}
                  <Icon name="chevronDown" size={18} className="text-gray-400 group-open:rotate-180" />
                </summary>
                <nav aria-label={column.title} className="pb-4">
                  <FooterLinks links={column.links} />
                </nav>
              </details>
            ))}
          </div>
          <NewsletterForm />
          <ContactLinks settings={settings} />
          <PaymentNote />
        </Container>
        <Container className="flex flex-col items-center gap-2 border-t border-black-800 py-5 text-label md:flex-row md:justify-between md:text-body-s">
          <p>
            © {year} {settings.storeName}, {settings.location}
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap justify-center gap-1">
              {legal.map((link, i) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                  {i < legal.length - 1 ? "," : null}
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </footer>
  );
}

interface FooterColumnData {
  readonly title: string;
  readonly links: readonly FooterLink[];
}

function FooterLinks({ links, className }: { readonly links: readonly FooterLink[]; readonly className?: string }): ReactElement {
  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {links.map((link) => (
        <li key={link.label}>
          <Link href={link.href} className="hover:text-white">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PaymentNote(): ReactElement {
  return (
    <div>
      <PaymentLogos bordered={false} />
      <p className="mt-2 inline-block rounded-sm bg-black-800 px-2.5 py-1.5 text-label font-extrabold text-white">Secured by Paystack</p>
    </div>
  );
}

function NewsletterForm(): ReactElement {
  return (
    <div>
      <p className="font-bold text-white">Deals & new arrivals</p>
      {/* Subscribe is wired in Phase 6 with marketing consent; the form posts nowhere until then. */}
      <form className="mt-3.5 flex" aria-label="Subscribe to deals and new arrivals">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            name="email"
            required
            placeholder="Enter your email"
            className="h-[46px] w-full rounded-l-sm bg-white px-3.5 text-black-900 placeholder:text-gray-500 focus:outline-none"
          />
        </label>
        <button type="submit" className="h-[46px] shrink-0 rounded-r-sm bg-red-600 px-5 font-bold whitespace-nowrap text-white hover:bg-red-700">
          Subscribe
        </button>
      </form>
    </div>
  );
}

function ContactLinks({ settings, className }: { readonly settings: StoreSettings; readonly className?: string }): ReactElement {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <a href={whatsappHref(settings)} className="flex items-center gap-2 hover:text-white">
        <Icon name="whatsapp" size={16} className="text-green-500" />
        {settings.phoneDisplay}
      </a>
      <a href={`mailto:${settings.email}`} className="flex items-center gap-2 break-all hover:text-white">
        <Icon name="mail" size={16} />
        {settings.email}
      </a>
      <p className="flex items-center gap-2">
        <Icon name="pin" size={16} />
        {settings.location}
      </p>
    </div>
  );
}

/** Quotes go through Request a part; WhatsApp is for questions. */
function SourcingBand({ settings, paths }: { readonly settings: StoreSettings; readonly paths: Paths }): ReactElement {
  return (
    <section aria-labelledby="sourcing-band" className="bg-red-600 text-white">
      <Container className="flex flex-col gap-4 py-5 md:h-24 md:flex-row md:items-center md:justify-between md:py-0">
        <div>
          <h2 id="sourcing-band" className="font-display text-h3 font-extrabold md:text-h2">
            Can&apos;t find your part? We&apos;ll source it.
          </h2>
          <p className="text-body-s opacity-90">Send your chassis number and we&apos;ll price it. Questions? WhatsApp us.</p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:gap-3">
          <ButtonLink href={paths.requestPart} variant="inverse">
            Request a part
          </ButtonLink>
          <ButtonLink href={whatsappHref(settings)} variant="secondary">
            <Icon name="whatsapp" size={18} />
            WhatsApp us
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
