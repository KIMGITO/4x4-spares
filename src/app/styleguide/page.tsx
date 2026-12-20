import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { PaymentLogos } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Icon, type IconName } from "@/components/ui/icon";
import { Card, Container, FeatureTile, SectionHeading } from "@/components/ui/layout";
import { Badge, StatusTag } from "@/components/ui/tag";
import { toMinor } from "@/lib/money";
import { ToggleDemo } from "./toggle-demo";

export const metadata: Metadata = {
  title: "Component gallery",
  robots: { index: false, follow: false },
};

/** SAMPLE products copied from the style guide (screen 0). */
/* eslint-disable ts-patterns/no-magic-numbers -- SAMPLE prices from the design are data */
const SAMPLE_PRODUCTS: readonly ProductCardData[] = [
  {
    href: "#",
    imageUrl: "/sample/p-brakepads.webp",
    imageAlt: "Toyota front brake pads in their box",
    overline: "Toyota",
    name: "Front Brake Pads, Land Cruiser Prado 150",
    detail: "2009 to 2023, 04465-60320",
    stock: { level: "in_stock", text: "In stock, ships in 24h" },
    priceMinor: toMinor(6500),
    compareAtMinor: toMinor(7800),
    badge: { label: "Genuine", tone: "red" },
  },
  {
    href: "#",
    imageUrl: "/sample/p-oilfilter.webp",
    imageAlt: "Toyota oil filter",
    overline: "Toyota",
    name: "Oil Filter, Hilux, Prado and Fortuner",
    detail: "1KD, 2KD, 1GD engines",
    stock: { level: "low_stock", text: "Low stock, 3 left" },
    priceMinor: toMinor(1450),
    badge: { label: "Best seller", tone: "black" },
  },
];
/* eslint-enable ts-patterns/no-magic-numbers */

/** More than 6 options, so the dropdown shows a search box (D-39). */
const STYLEGUIDE_MAKES = ["Toyota", "Nissan", "Mitsubishi", "Isuzu", "Subaru", "Mazda", "Suzuki", "Lexus"].map((name) => ({
  value: name.toLowerCase(),
  label: name,
}));

/** 6 or fewer options: a plain list. */
const STYLEGUIDE_SORT = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
];

const ICON_NAMES: readonly IconName[] = [
  "search", "user", "heart", "cart", "menu", "truck", "pin", "phone", "whatsapp", "shield", "support",
  "return", "lock", "check", "chevronRight", "chevronDown", "car", "upload", "globe", "star", "minus",
  "plus", "trash", "filter", "bolt",
];

/** Screen 0: every shared component in one place, for review against the style guide. Not indexed. */
export default function StyleguidePage(): ReactElement {
  return (
    <Container className="flex flex-col gap-6 py-10">
      <h1 className="font-display text-h1 font-extrabold">Component gallery</h1>

      <Section title="Typography">
        <p className="font-display text-display font-extrabold">The right part.</p>
        <p className="font-display text-h1 font-extrabold">Front Brake Pads</p>
        <p className="font-display text-h2 font-extrabold">Featured products</p>
        <p className="font-display text-h3 font-bold">Order summary</p>
        <p className="font-display text-price font-extrabold">KES 6,500</p>
        <p className="text-body-l">Imported from Dubai, delivered across Kenya.</p>
        <p className="text-body">Genuine Japanese parts for 4x4s.</p>
        <p className="text-body-s font-medium">Ships within 24 hours</p>
        <p className="text-label font-semibold uppercase">Chassis no.</p>
        <p className="text-overline font-extrabold text-red-600 uppercase">How it works</p>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>
            <Icon name="cart" size={18} />
            Add to cart
          </Button>
          <Button variant="secondary">Buy now</Button>
          <Button variant="outline">View details</Button>
          <Button variant="whatsapp">
            <Icon name="whatsapp" size={18} />
            WhatsApp us
          </Button>
          <Button variant="text">View all</Button>
          <Button size="lg">Continue to payment</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge tone="red">Genuine</Badge>
            <Badge tone="black">Best seller</Badge>
            <Badge tone="green">In stock</Badge>
            <Badge tone="amber">Low stock</Badge>
            <Badge tone="red">-17%</Badge>
            <Badge tone="black">Pair</Badge>
          </div>
        </Section>
        <Section title="Status tags (no dots)">
          <div className="flex flex-wrap gap-2">
            <StatusTag tone="green">Paid</StatusTag>
            <StatusTag tone="amber">To pack</StatusTag>
            <StatusTag tone="blue">Packed</StatusTag>
            <StatusTag tone="gray">On hold</StatusTag>
            <StatusTag tone="red">Failed</StatusTag>
          </div>
        </Section>
      </div>

      <Section title="Inputs">
        <div className="grid gap-4 md:grid-cols-4">
          <Input label="Chassis no." placeholder="e.g. GRJ150" />
          <Select label="Make" defaultValue="toyota" options={STYLEGUIDE_MAKES} hint="8 options: type to search" />
          <Select label="Sort by" defaultValue="featured" options={STYLEGUIDE_SORT} />
          <Input label="Phone" placeholder="+254 7XX XXX XXX" error="Enter a Kenyan number starting +254" />
        </div>
        <ToggleDemo />
      </Section>

      <Section title="Cards">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {SAMPLE_PRODUCTS.map((product, i) => (
            <ProductCard
              key={product.name}
              product={product}
              action={
                <Button variant={i ? "primary" : "secondary"} size="sm" block>
                  <Icon name="cart" size={16} />
                  Add to cart
                </Button>
              }
            />
          ))}
          <FeatureTile icon="shield" title="100% genuine parts" className="self-start">
            Japanese OEM and trusted brands
          </FeatureTile>
        </div>
      </Section>

      <Section title="Section heading">
        <SectionHeading title="Featured products" subtitle="Genuine parts in stock, prices include VAT" action={{ label: "View all products", href: "#" }} />
      </Section>

      <Section title="Payment logos">
        <PaymentLogos />
        <div className="inline-block rounded-sm bg-black-950 p-4">
          <PaymentLogos bordered={false} />
        </div>
      </Section>

      <Section title="Icons (24px, 1.8 stroke)">
        <ul className="flex flex-wrap gap-4">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex w-16 flex-col items-center gap-1.5">
              <span className="flex size-12 items-center justify-center rounded-sm bg-gray-100">
                <Icon name={name} />
              </span>
              <span className="text-tag text-gray-500">{name}</span>
            </li>
          ))}
        </ul>
      </Section>
    </Container>
  );
}

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }): ReactElement {
  return (
    <Card className="flex flex-col gap-4 p-6">
      <h2 className="font-display text-h3 font-extrabold">{title}</h2>
      {children}
    </Card>
  );
}
