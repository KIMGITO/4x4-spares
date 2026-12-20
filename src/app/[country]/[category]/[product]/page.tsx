import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { type ReactElement, type ReactNode, Suspense } from "react";
import { Breadcrumbs } from "@/components/catalogue/breadcrumbs";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { DeliveryEstimate } from "@/components/product/delivery-estimate";
import { DeliveryFees } from "@/components/product/delivery-fees";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { JsonLd } from "@/components/seo/json-ld";
import { PaymentLogos } from "@/components/ui/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import { Card, Container, SectionHeading } from "@/components/ui/layout";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/tag";
import { CONDITION_LABELS, type ConditionKey } from "@/lib/catalogue-query";
import { type CountryCode, toCountryCode } from "@/lib/countries";
import { discountPercent, formatMoney } from "@/lib/money";
import { type Paths, paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { type StoreSettings, whatsappHref } from "@/lib/store-settings";
import { stockLevel } from "@/server/catalogue/card";
import { relatedItems } from "@/server/catalogue/filter";
import { getCatalogue, getProduct, type ProductDetail } from "@/server/catalogue/queries";
import { todayIn } from "@/server/pricing/calendar";
import { getPricingRules } from "@/server/pricing/load";
import type { PriceLine } from "@/server/pricing/price";
import { productDelivery } from "@/server/pricing/product-delivery";
import type { PricingRules } from "@/server/pricing/rules";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/[category]/[product]">;

const RELATED_COUNT = 4;
const MINOR_PER_SHILLING = 100;

async function loadProduct(country: CountryCode, category: string, slug: string): Promise<ProductDetail | null> {
  const product = await getProduct(country, slug);
  // The proxy already 404s mismatched URLs; this guards direct renders.
  return product && product.rootCategory.slug === category ? product : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: code, category, product: slug } = await params;
  const country = toCountryCode(code);
  const product = await loadProduct(country, category, slug);
  if (!product) return {};
  const oem = product.oemNumber ? ` ${product.oemNumber}` : "";
  const image = product.images[0];
  return pageMetadata({
    // Product pages rank for part names and OEM numbers (flows.md, Content, SEO).
    title: product.seoTitle ?? `${product.name}${oem}`,
    description: product.seoDescription ?? `${product.name}${oem}. ${formatMoney(product.priceMinor)}, pay with M-Pesa or card. Delivered across Kenya.`,
    path: paths(country).product(category, product.slug),
    image: image ? { url: image.url, width: image.width, height: image.height, alt: image.alt } : undefined,
  });
}

/** Product page (screen 3; flows.md Product page). */
export default function ProductPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<Container className="min-h-[900px]" aria-busy="true" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const { country: code, category, product: slug } = await params;
  const country = toCountryCode(code);
  const product = await loadProduct(country, category, slug);
  if (!product) notFound();
  const p = paths(country);
  const [rules, catalogue, settings] = await Promise.all([getPricingRules(country), getCatalogue(country, product.kind), getStoreSettings(country)]);
  const related = relatedItems(catalogue, product, RELATED_COUNT);
  const href = p.product(category, product.slug);
  const image = product.images[0];
  const quoteOnly = stockLevel(product) === "quote_required";

  return (
    <Container className="pb-12">
      <Breadcrumbs
        crumbs={[
          { label: "Home", href: p.home },
          { label: product.rootCategory.name, href: p.category(product.rootCategory.slug) },
          ...(product.category.slug !== product.rootCategory.slug ? [{ label: product.category.name, href: p.category(product.category.slug) }] : []),
          { label: product.name },
        ]}
      />
      <ProductJsonLd product={product} url={href} quoteOnly={quoteOnly} />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <ProductGallery images={product.images} badge={product.condition === "new_genuine" && product.kind === "part" ? <Badge tone="red">Genuine Japanese</Badge> : undefined} />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap justify-between gap-2 text-body-s text-gray-500">
            <p>
              Brand: <span className="font-bold text-red-600 uppercase">{product.brand}</span>
              {product.oemNumber ? <>, Part no. {product.oemNumber}</> : null}
            </p>
            <p>SKU: {product.sku}</p>
          </div>
          <h1 className="font-display text-h2 font-extrabold md:text-h1">{product.name}</h1>
          <StockLine product={product} />
          <PriceBox product={product} quoteOnly={quoteOnly} />
          {product.kind === "part" ? <FitsCard product={product} paths={p} settings={settings} /> : <KeySpecs product={product} />}
          <PurchasePanel
            item={{ productId: product.id, href, name: product.name, imageUrl: image?.url ?? "/brand/logo-colour.webp", unitPriceMinor: product.priceMinor }}
            cartPath={p.cart}
            stockQty={product.stockQty}
            quoteOnly={quoteOnly}
          />
          <p className="flex flex-wrap items-center gap-1.5 text-body-s text-gray-500">
            <Icon name="whatsapp" size={16} className="text-green-500" />
            Questions about {product.kind === "part" ? "fit" : "this item"}?
            <a href={whatsappHref(settings, `Question about ${product.name}`)} className="font-bold text-black-900 hover:text-red-600">
              Ask us on WhatsApp.
            </a>
            Orders are placed here on the website.
          </p>
          <DeliveryFees zones={rules.zones}>
            <Suspense fallback={null}>
              <Estimate product={product} rules={rules} />
            </Suspense>
          </DeliveryFees>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-body-s text-gray-500">
            <TrustItem icon="shieldCheck">Genuine verified</TrustItem>
            <TrustItem icon="return">
              <Link href={p.legal("returns")} className="hover:text-red-600">
                Easy returns
              </Link>
            </TrustItem>
            {product.kind === "part" ? <TrustItem icon="check">Fit checked by chassis no.</TrustItem> : <TrustItem icon="check">Tested and graded</TrustItem>}
            <TrustItem icon="support">Expert advice</TrustItem>
          </ul>
        </div>
      </div>

      <Tabs className="mt-8" items={tabItems(product, rules, p)} />

      {related.length > 0 ? (
        <section className="mt-12">
          <SectionHeading title="Often bought together" action={{ label: "View all", href: p.category(product.rootCategory.slug) }} className="mb-5" />
          <ProductGrid items={related} paths={p} />
        </section>
      ) : null}
    </Container>
  );
}

/** Delivery dates depend on today, so they are worked out per request, after the cached page shell. */
async function Estimate({ product, rules }: { readonly product: ProductDetail; readonly rules: PricingRules }): Promise<ReactElement> {
  await connection();
  const line: PriceLine = {
    productId: product.id,
    categoryId: product.categoryId,
    unitPriceMinor: product.priceMinor,
    quantity: 1,
    stockLocation: product.stockLocation,
    parcel: product.parcel,
    quoteRequired: product.quoteRequired,
  };
  return <DeliveryEstimate delivery={productDelivery(line, rules, todayIn(rules.timeZone, new Date()))} />;
}

function StockLine({ product }: { readonly product: ProductDetail }): ReactElement {
  const level = stockLevel(product);
  const where = product.stockLocation === "nairobi" ? "Nairobi" : "Dubai";
  const lines: Readonly<Record<ReturnType<typeof stockLevel>, ReactElement>> = {
    in_stock: <Badge tone="green">In stock, {where}</Badge>,
    low_stock: <Badge tone="amber">Only {product.stockQty} left, {where}</Badge>,
    out_of_stock: <Badge tone="black">Out of stock</Badge>,
    quote_required: <Badge tone="black">Priced by quote</Badge>,
  };
  const note = product.stockLocation === "nairobi" ? "Ships within 24 hours" : "Ships from Dubai, see arrival dates below";
  return (
    <div className="flex flex-wrap items-center gap-3">
      {lines[level]}
      {level === "in_stock" || level === "low_stock" ? <span className="text-body-s text-gray-500">{note}</span> : null}
    </div>
  );
}

function PriceBox({ product, quoteOnly }: { readonly product: ProductDetail; readonly quoteOnly: boolean }): ReactElement {
  const off = discountPercent(product.priceMinor, product.compareAtMinor);
  return (
    <Card className="flex flex-wrap items-end justify-between gap-4 p-5">
      <div>
        {off && product.compareAtMinor && !quoteOnly ? (
          <p className="flex items-center gap-2">
            <s className="text-body text-gray-500">
              <span className="sr-only">Was </span>
              {formatMoney(product.compareAtMinor)}
            </s>
            <Badge tone="red">{off}% off</Badge>
          </p>
        ) : null}
        {quoteOnly ? (
          <p className="mt-1 text-body text-gray-700">
            <span className="font-display text-h2 font-extrabold text-black-900">Price on quote.</span> Order it and we send you the full price to pay or decline within 48 hours; nothing is charged before you pay.
          </p>
        ) : (
          <p className="mt-1">
            <span className="font-display text-h1 font-extrabold">{formatMoney(product.priceMinor)}</span>
            <span className="ml-2 text-body text-gray-500">
              {product.unitLabel ? `/ ${product.unitLabel}, ` : ""}VAT incl.
            </span>
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <PaymentLogos />
        <p className="text-label text-gray-500">M-Pesa or card, through Paystack</p>
      </div>
    </Card>
  );
}

function FitsCard({ product, paths: p, settings }: { readonly product: ProductDetail; readonly paths: Paths; readonly settings: StoreSettings }): ReactElement {
  return (
    <Card className="p-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-body font-bold">
          <Icon name="car" size={18} />
          Fits these vehicles
        </h2>
        <Link href={p.vehicles} className="text-body-s font-bold text-red-600 hover:text-red-700">
          Check my vehicle
        </Link>
      </div>
      <ul className="divide-y divide-gray-200">
        {product.fits.map((fit) => (
          <li key={fit.vehicleSlug} className="flex items-center gap-2.5 py-2 text-body-s">
            <Icon name="check" size={16} className="text-green-700" />
            <Link href={p.vehicle(fit.vehicleSlug)} className="hover:text-red-600">
              {fit.make} {fit.model} ({fit.yearFrom}–{fit.yearTo})
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex items-center gap-2 text-label text-gray-500">
        <Icon name="whatsapp" size={14} className="text-green-500" />
        Not sure?{" "}
        <a href={whatsappHref(settings, `Does ${product.name} fit my vehicle? Chassis number: `)} className="underline hover:text-black-900">
          Send your chassis number on WhatsApp
        </a>{" "}
        and we will confirm.
      </p>
    </Card>
  );
}

const KEY_SPECS = 4;

function KeySpecs({ product }: { readonly product: ProductDetail }): ReactElement {
  return (
    <Card className="p-5">
      <h2 className="mb-2 text-body font-bold">Key specifications</h2>
      <SpecTable specs={product.specs.slice(0, KEY_SPECS)} />
    </Card>
  );
}

function SpecTable({ specs }: { readonly specs: readonly { readonly label: string; readonly value: string }[] }): ReactElement {
  return (
    <dl className="divide-y divide-gray-200 text-body-s">
      {specs.map((spec) => (
        <div key={spec.label} className="flex justify-between gap-4 py-2">
          <dt className="text-gray-500">{spec.label}</dt>
          <dd className="text-right font-semibold">{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TrustItem({ icon, children }: { readonly icon: IconName; readonly children: ReactNode }): ReactElement {
  return (
    <li className="flex items-center gap-1.5">
      <Icon name={icon} size={16} className="text-red-600" />
      {children}
    </li>
  );
}

function tabItems(product: ProductDetail, rules: PricingRules, p: Paths): readonly { readonly id: string; readonly label: string; readonly content: ReactElement }[] {
  const details = [
    { label: "SKU", value: product.sku },
    ...(product.oemNumber ? [{ label: "OEM number", value: product.oemNumber }] : []),
    { label: "Condition", value: CONDITION_LABELS[product.condition as ConditionKey] },
    ...(product.warrantyMonths ? [{ label: "Warranty", value: `${product.warrantyMonths} months` }] : []),
  ];
  return [
    {
      id: "description",
      label: "Description",
      content: (
        <div className="grid gap-6 md:grid-cols-2">
          <p className="text-body text-gray-700">{product.description}</p>
          <SpecTable specs={product.specs} />
        </div>
      ),
    },
    {
      id: "specifications",
      label: "Specifications",
      // Admin specs may already list the OEM number or warranty: each label once.
      content: <SpecTable specs={[...product.specs, ...details.filter((d) => !product.specs.some((s) => s.label === d.label))]} />,
    },
    ...(product.kind === "part"
      ? [
          {
            id: "compatibility",
            label: "Compatibility",
            content: (
              <ul className="divide-y divide-gray-200 text-body-s">
                {product.fits.map((fit) => (
                  <li key={fit.vehicleSlug} className="flex justify-between gap-4 py-2">
                    <Link href={p.vehicle(fit.vehicleSlug)} className="font-semibold hover:text-red-600">
                      {fit.make} {fit.model}
                    </Link>
                    <span className="text-gray-500">
                      {fit.yearFrom}–{fit.yearTo}
                    </span>
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
    {
      id: "reviews",
      label: "Reviews",
      content: <p className="text-body-s text-gray-700">No reviews yet. Only customers who bought this item can review it, and every review is checked before it appears.</p>,
    },
    {
      id: "delivery",
      label: "Delivery & returns",
      content: (
        <div className="flex flex-col gap-4 text-body-s">
          <table className="w-full max-w-xl text-left">
            <thead className="text-label text-gray-500 uppercase">
              <tr>
                <th className="py-2 font-semibold">Zone</th>
                <th className="py-2 font-semibold">Fee</th>
                <th className="py-2 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rules.zones.map((zone) => (
                <tr key={zone.id}>
                  <td className="py-2">{zone.name}</td>
                  <td className="py-2">{zone.feeMinor === 0 ? "Free" : formatMoney(zone.feeMinor)}</td>
                  <td className="py-2">{zone.timeLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-gray-700">
            The total at checkout includes every charge, so there is nothing more to pay on delivery. Returns and refunds follow our{" "}
            <Link href={p.legal("returns")} className="font-bold text-red-600 hover:text-red-700">
              Returns & Refunds policy
            </Link>
            .
          </p>
        </div>
      ),
    },
  ];
}

const SCHEMA_CONDITION: Readonly<Record<string, string>> = {
  new_genuine: "https://schema.org/NewCondition",
  new_aftermarket: "https://schema.org/NewCondition",
  new_device: "https://schema.org/NewCondition",
  used_tested: "https://schema.org/UsedCondition",
  ex_uk: "https://schema.org/RefurbishedCondition",
};

/** Product + Offer structured data: price in KES and availability (CLAUDE.md section 8). Quote items have no fixed price, so no Offer. */
function ProductJsonLd({ product, url, quoteOnly }: { readonly product: ProductDetail; readonly url: string; readonly quoteOnly: boolean }): ReactElement {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        sku: product.sku,
        ...(product.oemNumber ? { mpn: product.oemNumber } : {}),
        brand: { "@type": "Brand", name: product.brand },
        image: product.images.map((image) => absoluteUrl(image.url)),
        ...(quoteOnly
          ? {}
          : {
              offers: {
                "@type": "Offer",
                url: absoluteUrl(url),
                priceCurrency: "KES",
                price: (product.priceMinor / MINOR_PER_SHILLING).toFixed(0),
                availability: product.stockQty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                itemCondition: SCHEMA_CONDITION[product.condition],
              },
            }),
      }}
    />
  );
}
