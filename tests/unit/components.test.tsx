/* eslint-disable ts-patterns/no-magic-numbers -- test inputs and expected values are literal data */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { initials } from "@/components/layout/admin-shell";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { Input } from "@/components/ui/form";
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
