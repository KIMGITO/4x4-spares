import Link from "next/link";
import type { ReactElement } from "react";
import { Logo, PaymentLogos } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Container } from "@/components/ui/layout";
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
  return (
    <footer>
      <SourcingBand settings={settings} paths={paths} />
      <div className="bg-black-950 text-body-s text-gray-400">
        <Container className="hidden justify-between gap-12 pt-13 pb-10 md:flex">
          <div className="max-w-[330px]">
            <Logo storeName={settings.storeName} tone="white" height={84} />
            {settings.tagline ? <p className="mt-4 font-bold text-white">{settings.tagline}</p> : null}
            <p className={settings.tagline ? "mt-2 mb-5 leading-relaxed" : "mt-4 mb-5 leading-relaxed"}>{settings.footerBlurb}</p>
            <PaymentLogos bordered={false} />
            <p className="mt-2 inline-block rounded-sm bg-black-800 px-2.5 py-1.5 text-label font-extrabold text-white">
              Secured by Paystack
            </p>
          </div>
          <FooterColumn title="Shop" links={shopLinks} />
          <FooterColumn title="Help" links={help} />
          <FooterColumn title="Company" links={company} />
          <div className="w-[300px]">
            <p className="font-bold text-white">Deals & new arrivals</p>
            {/* Subscribe is wired in Phase 6 with marketing consent; the form posts nowhere until then. */}
            <form className="mt-3.5 flex" aria-label="Subscribe to deals and new arrivals">
              <label className="flex-1">
                <span className="sr-only">Email address</span>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Enter your email"
                  className="h-[46px] w-full rounded-l-sm bg-white px-3.5 text-black-900 placeholder:text-gray-500 focus:outline-none"
                />
              </label>
              <button type="submit" className="h-[46px] rounded-r-sm bg-red-600 px-5 font-bold text-white hover:bg-red-700">
                Subscribe
              </button>
            </form>
            <p className="mt-4">
              <a href={whatsappHref(settings)} className="block hover:text-white">
                {settings.phoneDisplay}
              </a>
              <a href={`mailto:${settings.email}`} className="block hover:text-white">
                {settings.email}
              </a>
            </p>
          </div>
        </Container>
        <Container className="flex flex-col items-center gap-3 py-6 text-center md:hidden">
          <Logo storeName={settings.storeName} tone="white" height={56} />
          {settings.tagline ? <p className="font-bold text-white">{settings.tagline}</p> : null}
          <PaymentLogos size={14} bordered={false} className="justify-center" />
        </Container>
        <Container className="flex flex-col items-center gap-2 border-t border-black-800 py-5 text-label md:flex-row md:justify-between md:text-body-s">
          <p>
            © {year} {settings.storeName}, {settings.location}
          </p>
          <nav aria-label="Legal">
            <ul className="flex gap-1">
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

function FooterColumn({ title, links }: { readonly title: string; readonly links: readonly FooterLink[] }): ReactElement {
  return (
    <nav aria-label={title}>
      <p className="font-bold text-white">{title}</p>
      <ul className="mt-2.5 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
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
