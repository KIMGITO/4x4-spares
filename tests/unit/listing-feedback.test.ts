import { describe, expect, it } from "vitest";
import { listPosition } from "@/components/ui/dropdown";
import { activeFilters, clearFiltersHref } from "@/lib/active-filters";
import { catalogueHref, parseCatalogueQuery } from "@/lib/catalogue-query";
import { deliverySummary } from "@/server/pricing/delivery-summary";

const NAMES = {
  makes: ["Toyota", "Nissan"],
  categories: [{ slug: "brakes", name: "Brakes" }],
  brands: ["HP"],
  vehicles: [{ slug: "toyota-prado-150", make: "Toyota", model: "Prado 150" }],
};

describe("applied filters are shown (D-71)", () => {
  it("lists nothing when no filter is applied; search text and sort are not filters", () => {
    expect(activeFilters(parseCatalogueQuery({ q: "pads", sort: "newest" }), NAMES)).toEqual([]);
  });

  it("names each filter and removes only that one", () => {
    const query = parseCatalogueQuery({
      make: ["toyota", "nissan"],
      category: "brakes",
      min: "1000",
      vehicle: "toyota-prado-150",
      year: "2016",
    });
    const filters = activeFilters(query, NAMES);
    expect(filters.map((f) => f.label)).toEqual(["Toyota", "Nissan", "Toyota Prado 150, 2016", "Brakes", "From KES 1,000"]);
    const toyota = filters[0];
    expect(toyota && catalogueHref("/ke/shop", query, toyota.remove)).not.toContain("make=toyota");
    expect(toyota && catalogueHref("/ke/shop", query, toyota.remove)).toContain("make=nissan");
    expect(filters.find((f) => f.key === "vehicle")?.vehicle).toBe(true);
  });

  it("leaves the vehicle out on vehicle pages, where it is fixed", () => {
    const query = parseCatalogueQuery({ vehicle: "toyota-prado-150" });
    expect(activeFilters(query, NAMES, { fixedVehicle: true })).toEqual([]);
  });

  it("labels price ranges and device filters", () => {
    const query = parseCatalogueQuery({
      min: "1000",
      max: "5000",
      ram: "16",
      storage: "1000",
      type: "laptop",
      brand: "hp",
    });
    expect(activeFilters(query, NAMES).map((f) => f.label)).toEqual(["Laptops", "HP", "16GB RAM", "1TB storage", "KES 1,000 to KES 5,000"]);
  });

  it("clear all keeps only the search text", () => {
    expect(clearFiltersHref("/ke/search", { q: "brake pads" })).toBe("/ke/search?q=brake%20pads");
    expect(clearFiltersHref("/ke/shop", {})).toBe("/ke/shop");
  });
});

describe("dropdown list position (D-66)", () => {
  const viewport = { width: 400, height: 800 };
  const rect = (top: number, left = 16, width = 200, height = 44): DOMRect =>
    ({
      top,
      left,
      width,
      height,
      bottom: top + height,
      right: left + width,
      x: left,
      y: top,
      toJSON: () => ({}),
    }) as DOMRect;

  it("opens below the button when there is room", () => {
    const style = listPosition(rect(100), viewport);
    expect(style.position).toBe("fixed");
    expect(style.top).toBe(148);
    expect(style.bottom).toBeUndefined();
  });

  it("opens above the button near the bottom of the screen", () => {
    const style = listPosition(rect(700), viewport);
    expect(style.top).toBeUndefined();
    expect(style.bottom).toBe(104);
  });

  it("never runs off the right edge", () => {
    const style = listPosition(rect(100, 300, 200), viewport);
    expect(style.left).toBe(192);
  });
});

describe("delivery summary (moved from the removed trust row)", () => {
  it("falls back to a plain line when there are no zones", () => {
    expect(deliverySummary([])).toBe("Delivery across Kenya");
  });
});
