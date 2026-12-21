/* eslint-disable ts-patterns/no-magic-numbers -- test inputs and expected values are literal data */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { initials } from "@/components/layout/admin-shell";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { Input } from "@/components/ui/form";
import { OptionCard } from "@/components/ui/option-card";
import { Stepper } from "@/components/ui/stepper";
import { PriceSummary } from "@/components/orders/price-summary";
import { type OrderCharges, priceRows } from "@/lib/orders/price-rows";
import { Badge, StatusTag } from "@/components/ui/tag";
import { isCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { toMinor } from "@/lib/money";

describe("StatusTag (CLAUDE.md section 5: no coloured dots)", () => {
  it("renders plain text only, square-ish, with no dot element or bullet", () => {
    render(<StatusTag tone="green">Paid</StatusTag>);
    const tag = screen.getByText("Paid");
    expect(tag.childElementCount).toBe(0);
    expect(tag.textContent).toBe("Paid");
    expect(tag.className).toContain("rounded-xs");
    expect(tag.className).not.toContain("rounded-full");
  });
});

describe("Badge", () => {
  it("is uppercase and square-ish", () => {
    render(<Badge tone="red">Genuine</Badge>);
    const badge = screen.getByText("Genuine");
    expect(badge.className).toContain("uppercase");
    expect(badge.className).toContain("rounded-xs");
  });
});

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button>Add to cart</Button>);
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveAttribute("type", "button");
  });
});

describe("Input", () => {
  it("is labelled, and an error is announced and marks the field invalid", () => {
    render(<Input label="Phone" error="Enter a Kenyan number starting +254" />);
    const input = screen.getByLabelText("Phone");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a Kenyan number starting +254");
  });
});

describe("ProductCard", () => {
  it("shows the price, the struck-through old price and one link name", () => {
    render(
      <ProductCard
        product={{
          href: "/ke/brakes/prado-150-front-brake-pads",
          imageUrl: "/sample/p-brakepads.webp",
          imageAlt: "Toyota front brake pads",
          overline: "Toyota",
          name: "Front Brake Pads, Land Cruiser Prado 150",
          stock: { level: "in_stock", text: "In stock, ships in 24h" },
          priceMinor: toMinor(6500),
          compareAtMinor: toMinor(7800),
        }}
      />,
    );
    expect(screen.getByText("KES 6,500")).toBeInTheDocument();
    expect(screen.getByText("KES 7,800").closest("s")).not.toBeNull();
    expect(
      screen.getByRole("link", {
        name: "Front Brake Pads, Land Cruiser Prado 150",
      }),
    ).toHaveAttribute("href", "/ke/brakes/prado-150-front-brake-pads");
  });
});

describe("Rating (approved reviews only)", () => {
  it("shows nothing when there are no approved reviews (D-79)", () => {
    const { container } = render(<Rating size="md" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the average and count", () => {
    render(<Rating rating={{ average: 4.6, count: 25 }} />);
    expect(screen.getByText(/Rated 4\.6 out of 5/)).toBeInTheDocument();
    expect(screen.getByText(/\(25 reviews\)/)).toBeInTheDocument();
  });
});

describe("ProductCard layout (D-69, D-79)", () => {
  it("uses a 4:3 photo on phones and square from tablet up, a regular-weight two-line name, no tags and no empty rating", () => {
    const { container } = render(
      <ProductCard
        product={{
          href: "/ke/brakes/pads",
          imageUrl: "/sample/p-brakepads.webp",
          imageAlt: "Pads",
          overline: "Toyota",
          name: "Front Brake Pads",
          stock: { level: "in_stock", text: "In stock" },
          priceMinor: toMinor(6500),
        }}
      />,
    );
    expect(container.querySelector("a.md\\:aspect-square")).not.toBeNull();
    const heading = screen.getByRole("heading", { name: "Front Brake Pads" });
    expect(heading).toHaveClass("font-normal", "line-clamp-2");
    expect(screen.queryByText(/No reviews/)).toBeNull();
  });
});

describe("helpers", () => {
  it("initials: 'Admin K.' becomes 'AK'", () => {
    expect(initials("Admin K.")).toBe("AK");
    expect(initials("  Mary   Wanjiru Kamau ")).toBe("MW");
  });

  it("only live countries are valid; paths are lowercase under the country", () => {
    expect(isCountryCode("ke")).toBe(true);
    expect(isCountryCode("ug")).toBe(false);
    expect(isCountryCode("toString")).toBe(false);
    expect(paths("ke").product("brakes", "prado-150-front-brake-pads")).toBe("/ke/brakes/prado-150-front-brake-pads");
    expect(paths("ke").legal("cookies")).toBe("/ke/legal/cookies");
  });
});

describe("Stepper", () => {
  it("marks the current step and says which steps are done", () => {
    render(<Stepper steps={["Cart", "Delivery & shipping", "Payment"]} current={1} />);
    const [cart, delivery, payment] = screen.getAllByRole("listitem");
    expect(cart).toHaveTextContent("(done)");
    expect(delivery).toHaveAttribute("aria-current", "step");
    expect(payment).not.toHaveAttribute("aria-current");
  });
});

describe("OptionCard", () => {
  it("is a radio button named by its content; a disabled one cannot be chosen", () => {
    render(
      <OptionCard name="method" value="air" checked={false} disabled onSelect={() => undefined}>
        Air express
      </OptionCard>,
    );
    expect(screen.getByRole("radio", { name: "Air express" })).toBeDisabled();
  });
});

describe("PriceSummary", () => {
  const charges: OrderCharges = {
    itemCount: 1, itemsMinor: 650_000, shippingMinor: 265_000, dutyVatMinor: 138_000, clearingMinor: 50_000, deliveryMinor: 65_000, discountMinor: 0,
    totalMinor: 1_168_000, shipsFromDubai: true, methodName: "Air economy", chargeableGrams: 2100, isPickup: false, town: "Nakuru",
  };

  it("lists every charge of a Dubai order separately", () => {
    render(<PriceSummary rows={priceRows(charges)} totalMinor={charges.totalMinor} />);
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Items (1)", "Air economy shipping2.1 kg chargeable weight", "Import duty & VATIncluded, no extra charges on arrival", "Clearing & handling", "Delivery to Nakuru", "Total",
    ]);
  });

  it("shows no Dubai charges for Nairobi stock, and FREE for pickup", () => {
    expect(priceRows({ ...charges, shipsFromDubai: false, isPickup: true, deliveryMinor: 0 })).toEqual([
      { label: "Items (1)", amount: "KES 6,500" },
      { label: "Pickup", amount: "FREE" },
    ]);
  });
});
