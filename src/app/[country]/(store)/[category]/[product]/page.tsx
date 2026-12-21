import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { type ReactElement, Suspense } from "react";
import { Breadcrumbs } from "@/components/catalogue/breadcrumbs";
import { DeliveryEstimate } from "@/components/product/delivery-estimate";
import { STOCK_TEXT_CLASS } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductStrip } from "@/components/product/product-strip";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { Container } from "@/components/ui/layout";
import { Rating } from "@/components/ui/rating";
import { CONDITION_LABELS, type ConditionKey } from "@/lib/catalogue-query";
import { cn } from "@/lib/cn";
import { type CountryCode, toCountryCode } from "@/lib/countries";
import { discountPercent, formatMoney } from "@/lib/money";
import { type Paths, paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { whatsappHref } from "@/lib/store-settings";
import { productHref, stockLevel, stockText } from "@/server/catalogue/card";
import { relatedItems } from "@/server/catalogue/filter";
import { getCatalogue, getProduct, type ProductDetail } from "@/server/catalogue/queries";
import { todayIn } from "@/server/pricing/calendar";
import { getPricingRules } from "@/server/pricing/load";
import type { PriceLine } from "@/server/pricing/price";
import { productDelivery } from "@/server/pricing/product-delivery";
import type { PricingRules } from "@/server/pricing/rules";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/[category]/[product]">;

const RELATED_COUNT = 8;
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

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <ProductGallery images={product.images} />

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="truncate text-label text-gray-500">
              <span className="font-bold text-black-900 uppercase">{product.brand}</span>
              {product.oemNumber ? <>, Part no. {product.oemNumber}</> : null}
            </p>
            <h1 className="text-h3 font-semibold text-black-900 md:text-h2">{product.name}</h1>
            <Rating size="md" />
          </div>
          <Price product={product} quoteOnly={quoteOnly} />
          <p className={cn("text-body-s font-semibold", STOCK_TEXT_CLASS[stockLevel(product)])}>{stockText(product)}</p>
          {product.kind === "part" && product.fits.length > 0 ? <Fits product={product} paths={p} /> : null}
          <PurchasePanel
            item={{ productId: product.id, href, name: product.name, imageUrl: image?.url ?? "/brand/logo-colour.webp", unitPriceMinor: product.priceMinor }}
            cartPath={p.cart}
            stockQty={product.stockQty}
            quoteOnly={quoteOnly}
          />
          {/* Arrival dates stay on the product page (CLAUDE.md section 3); the fee table belongs to checkout (D-79). */}
          <Suspense fallback={null}>
            <Estimate product={product} rules={rules} />
          </Suspense>
          <p className="flex flex-wrap items-center gap-1.5 text-label text-gray-500">
            <Icon name="whatsapp" size={14} className="text-green-500" />
            Questions about {product.kind === "part" ? "fit" : "this item"}?
            <a href={whatsappHref(settings, `Question about ${product.name}`)} className="font-bold text-black-900 hover:text-red-600">
              Ask us on WhatsApp.
            </a>
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-body font-bold">Description</h2>
          <p className="text-body-s whitespace-pre-line text-gray-700">{product.description}</p>
        </section>
        <section>
          <h2 className="mb-2 text-body font-bold">Specifications</h2>
          <SpecTable specs={specRows(product)} />
        </section>
      </div>

      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-body font-bold">Often bought together</h2>
          <ProductStrip
            items={related.map((item) => ({
              href: productHref(item, p),
              name: item.name,
              imageUrl: item.image?.url ?? "/brand/logo-colour.webp",
              imageAlt: item.image?.alt ?? item.name,
            }))}
          />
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
    stockQty: product.stockQty,
  };
  return <DeliveryEstimate delivery={productDelivery(line, rules, todayIn(rules.timeZone, new Date()))} />;
}

/** Price, the old price when on sale, and "VAT incl." No payment logos here: they belong at checkout (D-79). */
function Price({ product, quoteOnly }: { readonly product: ProductDetail; readonly quoteOnly: boolean }): ReactElement {
  if (quoteOnly) {
    return (
      <p className="text-body-s text-gray-700">
        <span className="block font-display text-h3 font-extrabold text-black-900">Price on quote</span>
        Order it and we send you the full price to pay or decline within 48 hours; nothing is charged before you pay.
      </p>
    );
  }
  const off = discountPercent(product.priceMinor, product.compareAtMinor);
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="font-display text-h2 font-extrabold whitespace-nowrap md:text-h1">{formatMoney(product.priceMinor)}</span>
      {off && product.compareAtMinor ? (
        <s className="text-body whitespace-nowrap text-gray-500">
          <span className="sr-only">Was </span>
          {formatMoney(product.compareAtMinor)}
        </s>
      ) : null}
      <span className="text-body-s whitespace-nowrap text-gray-500">{product.unitLabel ? `per ${product.unitLabel}, ` : ""}VAT incl.</span>
    </p>
  );
}

/** "Fits" and the vehicles, each linking to its vehicle page. */
function Fits({ product, paths: p }: { readonly product: ProductDetail; readonly paths: Paths }): ReactElement {
  return (
    <div className="text-body-s">
      <p className="mb-1 font-bold">Fits</p>
      <ul className="flex flex-col gap-1">
        {product.fits.map((fit) => (
          <li key={fit.vehicleSlug} className="flex items-center gap-2">
            <Icon name="check" size={14} className="shrink-0 text-green-700" />
            <Link href={p.vehicle(fit.vehicleSlug)} className="hover:text-red-600">
              {fit.make} {fit.model} ({fit.yearFrom}–{fit.yearTo})
            </Link>
          </li>
        ))}
      </ul>
    </div>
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

/** Admin specs, then SKU, OEM number, condition and warranty where the admin specs do not list them already. */
function specRows(product: ProductDetail): readonly { readonly label: string; readonly value: string }[] {
  const details = [
    { label: "SKU", value: product.sku },
    ...(product.oemNumber ? [{ label: "OEM number", value: product.oemNumber }] : []),
    { label: "Condition", value: CONDITION_LABELS[product.condition as ConditionKey] },
    ...(product.warrantyMonths ? [{ label: "Warranty", value: `${product.warrantyMonths} months` }] : []),
  ];
  return [...product.specs, ...details.filter((d) => !product.specs.some((s) => s.label === d.label))];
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
