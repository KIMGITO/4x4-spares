import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { fittingTitle, pageMetadata } from "@/lib/seo";
import { makesPhrase, vehicleMakes } from "@/lib/vehicles";
import { getCategories, getVehicles } from "@/server/catalogue/queries";
import { ListingContent } from "../_catalogue/listing-content";
import { ListingFallback } from "../_catalogue/listing-fallback";

type Props = PageProps<"/[country]/[category]">;

async function findCategory(slug: string): Promise<Awaited<ReturnType<typeof getCategories>>[number] | undefined> {
  return (await getCategories()).find((c) => c.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, category: slug } = await params;
  const category = await findCategory(slug);
  if (!category) return {};
  const part = category.kind === "part";
  return pageMetadata({
    title: category.seoTitle ?? (part ? fittingTitle(`${category.name} for 4x4s in Kenya`, `${category.name} for 4x4s`) : fittingTitle(`${category.name} in Kenya`, category.name)),
    description:
      category.seoDescription ??
      (part
        ? `${category.name} for ${makesPhrase(vehicleMakes(await getVehicles()))}. Filter by your vehicle; pay with M-Pesa or card.`
        : `New and ex-UK ${category.name.toLowerCase()} from Dubai, tested and covered by warranty. Pay with M-Pesa or card.`),
    path: paths(toCountryCode(country)).category(category.slug),
  });
}

/** Category page, e.g. /ke/brakes (screen 2). Sub-categories (brake pads) list under their parent. */
export default function CategoryPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={<ListingFallback />}>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: Pick<Props, "params" | "searchParams">): Promise<ReactElement> {
  const { country: code, category: slug } = await params;
  const category = await findCategory(slug);
  if (!category) notFound();
  const country = toCountryCode(code);
  const p = paths(country);
  const parent = category.parentSlug ? await findCategory(category.parentSlug) : undefined;
  const part = category.kind === "part";
  return (
    <ListingContent
      country={country}
      kind={category.kind}
      scope={{ categorySlug: category.slug }}
      searchParams={await searchParams}
      path={p.category(category.slug)}
      crumbs={[
        { label: "Home", href: p.home },
        part ? { label: "Shop", href: p.shop } : { label: "Laptops & Phones", href: p.laptopsPhones },
        ...(parent ? [{ label: parent.name, href: p.category(parent.slug) }] : []),
      ]}
      name={category.name}
      title={part ? `${category.name} for your 4x4` : category.name}
      lead={part ? "Choose your vehicle to see only parts that fit." : "New and ex-UK, tested and covered by warranty."}
      noun={part ? "parts" : "products"}
    />
  );
}
