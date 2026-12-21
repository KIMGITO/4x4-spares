/* eslint-disable ts-patterns/no-magic-numbers -- prices, years, counts and page numbers are test data */
import { beforeEach, describe, expect, it } from "vitest";
import { catalogueHref, EMPTY_QUERY, makesExcludeVehicle, PAGE_SIZE, parseCatalogueQuery, slugify, toSearchParams } from "@/lib/catalogue-query";
import { pageList } from "@/lib/pagination";
import { fittingTitle } from "@/lib/seo";
import { paths } from "@/lib/paths";
import { findVehicleByChassis, makesPhrase, vehicleMakes, vehicleYears } from "@/lib/vehicles";
import { stockText, toProductCard } from "@/server/catalogue/card";
import { applyFilters, buildListing, type CatalogueItem, facetCounts, relatedItems, searchScore, storageMatches } from "@/server/catalogue/filter";
import { routeExists, toRouteIndex } from "@/lib/route-index";
import { PHONE_BRANDS, SAMPLE_CATEGORIES, SAMPLE_PRODUCTS, SAMPLE_VEHICLES } from "../../prisma/sample-data";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { cartCount, cartSubtotal, useCartStore } from "@/stores/cart-store";

function item(overrides: Partial<CatalogueItem> & Pick<CatalogueItem, "id" | "name">): CatalogueItem {
  return {
    slug: slugify(overrides.name),
    kind: "part",
    brand: "Toyota",
    summary: null,
    oemNumber: null,
    oemSearch: null,
    priceMinor: 100_000,
    compareAtMinor: null,
    condition: "new_genuine",
    deviceType: null,
    ramGb: null,
    storageGb: null,
    warrantyMonths: null,
    label: null,
    stockLocation: "nairobi",
    stockQty: 10,
    lowStockAt: 3,
    quoteRequired: false,
    featured: false,
    sortOrder: 0,
    createdAtMs: 0,
    categorySlugs: ["brakes"],
    rootCategory: { slug: "brakes", name: "Brakes" },
    category: { slug: "brakes", name: "Brakes" },
    image: null,
    fits: [],
    ...overrides,
  };
}

const PRADO = { vehicleSlug: "toyota-land-cruiser-prado-150", make: "Toyota", model: "Prado 150", yearFrom: 2009, yearTo: 2023 };
const NAVARA = { vehicleSlug: "nissan-navara-d40", make: "Nissan", model: "Navara D40", yearFrom: 2005, yearTo: 2015 };

const PADS = item({ id: "pads", name: "Front Brake Pads Prado 150", oemNumber: "04465-60320", oemSearch: "0446560320", priceMinor: 650_000, compareAtMinor: 780_000, label: "genuine", featured: true, sortOrder: 1, categorySlugs: ["brake-pads", "brakes"], fits: [PRADO] });
const PADS_OTHER = item({ id: "pads2", name: "Rear Brake Pads with 04465 in the name", sortOrder: 2, fits: [PRADO] });
const SHOCKS = item({ id: "shocks", name: "Front Shock Absorbers Navara", priceMinor: 2_450_000, condition: "new_aftermarket", categorySlugs: ["suspension"], rootCategory: { slug: "suspension", name: "Suspension" }, category: { slug: "suspension", name: "Suspension" }, fits: [NAVARA], sortOrder: 3 });
const PARTS = [PADS, PADS_OTHER, SHOCKS];

const LAPTOP_16 = item({ id: "hp", name: "HP EliteBook", kind: "device", brand: "HP", condition: "ex_uk", deviceType: "laptop", ramGb: 16, storageGb: 512, warrantyMonths: 6 });
const LAPTOP_8 = item({ id: "mac", name: "MacBook Air", kind: "device", brand: "Apple", condition: "ex_uk", deviceType: "laptop", ramGb: 8, storageGb: 256 });
const LAPTOP_NEW_16 = item({ id: "dell", name: "Dell Latitude", kind: "device", brand: "Dell", condition: "new_device", deviceType: "laptop", ramGb: 16, storageGb: 1024 });
const PHONE_16 = item({ id: "phone", name: "Phone 16GB", kind: "device", brand: "Samsung", condition: "ex_uk", deviceType: "phone", ramGb: 16, storageGb: 128 });
const DEVICES = [LAPTOP_16, LAPTOP_8, LAPTOP_NEW_16, PHONE_16];

describe("URL filters (one format for reading and writing)", () => {
  it("reads lists, numbers and the sort, dropping anything invalid", () => {
    const query = parseCatalogueQuery({ make: ["toyota", "Bad Slug"], ram: ["16", "x"], condition: "ex_uk", sort: "price-asc", page: "2", year: "2016", vehicle: "../etc" });
    expect(query.make).toEqual(["toyota"]);
    expect(query.ram).toEqual([16]);
    expect(query.condition).toEqual(["ex_uk"]);
    expect(query.sort).toBe("price-asc");
    expect(query.page).toBe(2);
    expect(query.year).toBe(2016);
    expect(query.vehicle).toBeUndefined();
  });

  it("falls back to featured, page 1 for unknown values", () => {
    const query = parseCatalogueQuery({ sort: "cheapest", page: "-3" });
    expect(query.sort).toBe("featured");
    expect(query.page).toBe(1);
  });

  it("writes short canonical URLs and resets to page 1 when a filter changes", () => {
    const query = { ...EMPTY_QUERY, make: ["toyota"], page: 3 };
    expect(catalogueHref("/ke/shop", query)).toBe("/ke/shop?make=toyota");
    expect(catalogueHref("/ke/shop", query, { page: 2 })).toBe("/ke/shop?make=toyota&page=2");
    expect(toSearchParams(EMPTY_QUERY).toString()).toBe("");
  });

  it("slugifies names", () => {
    expect(slugify("Land Cruiser 70/200")).toBe("land-cruiser-70-200");
  });
});

describe("C-01: vehicle filter", () => {
  it("lists only parts that fit the vehicle and year", () => {
    const query = { ...EMPTY_QUERY, vehicle: PRADO.vehicleSlug, year: 2016 };
    expect(applyFilters(PARTS, query).map((i) => i.id)).toEqual(["pads", "pads2"]);
    expect(applyFilters(PARTS, { ...query, year: 2005 })).toEqual([]);
  });

  it("filters by vehicle make", () => {
    expect(applyFilters(PARTS, { ...EMPTY_QUERY, make: ["nissan"] }).map((i) => i.id)).toEqual(["shocks"]);
  });

  it("a sub-category item is in its parent category", () => {
    expect(applyFilters(PARTS, { ...EMPTY_QUERY, category: ["brakes"] }).map((i) => i.id)).toContain("pads");
  });
});

describe("C-02: search by part number", () => {
  it("ranks the exact OEM number first, with or without the dash", () => {
    const listing = buildListing(PARTS, {}, { ...EMPTY_QUERY, q: "04465-60320" });
    expect(listing.items[0]?.id).toBe("pads");
    expect(searchScore(PADS, "0446560320")).toBeGreaterThan(searchScore(PADS_OTHER, "04465"));
  });

  it("needs every word to match a name, brand or fitting vehicle", () => {
    expect(searchScore(SHOCKS, "navara shock")).toBeGreaterThan(0);
    expect(searchScore(SHOCKS, "navara pads")).toBe(0);
  });
});

describe("C-03: laptops & phones filters and counts", () => {
  const query = { ...EMPTY_QUERY, type: ["laptop" as const], condition: ["ex_uk" as const], ram: [16] };

  it("Laptops + Ex-UK + 16GB shows only ex-UK laptops with 16GB", () => {
    expect(applyFilters(DEVICES, query).map((i) => i.id)).toEqual(["hp"]);
  });

  it("each group's counts apply the other groups' filters", () => {
    const counts = facetCounts(DEVICES, query);
    // RAM counts ignore the RAM filter: ex-UK laptops are hp (16) and mac (8).
    expect(counts.ram).toEqual({ "16": 1, "8": 1 });
    // Condition counts ignore the condition filter: 16GB laptops are hp (ex-UK) and dell (new).
    expect(counts.condition).toEqual({ ex_uk: 1, new_device: 1 });
    // Type counts ignore the type filter: ex-UK 16GB devices are the hp laptop and the phone.
    expect(counts.type).toEqual({ laptop: 1, phone: 1 });
  });

  it("the largest storage option means that size or more", () => {
    expect(storageMatches(512, 1024)).toBe(true);
    expect(storageMatches(256, 512)).toBe(false);
  });
});

describe("listing", () => {
  it("sorts by price and paginates", () => {
    const many = Array.from({ length: PAGE_SIZE + 3 }, (_, i) => item({ id: `p${i}`, name: `Part ${i}`, priceMinor: (i + 1) * 100 }));
    const page2 = buildListing(many, {}, { ...EMPTY_QUERY, sort: "price-desc", page: 2 });
    expect(page2.total).toBe(PAGE_SIZE + 3);
    expect(page2.pageCount).toBe(2);
    expect(page2.items.map((i) => i.priceMinor)).toEqual([300, 200, 100]);
  });

  it("deals scope keeps only items below their compare-at price", () => {
    expect(buildListing(PARTS, { dealsOnly: true }, EMPTY_QUERY).items.map((i) => i.id)).toEqual(["pads"]);
  });

  it("related items prefer the same vehicle", () => {
    expect(relatedItems(PARTS, PADS, 2).map((i) => i.id)).toEqual(["pads2", "shocks"]);
  });
});

describe("a chosen make beats the saved vehicle (D-80)", () => {
  it("a make filter without the vehicle's make excludes the vehicle", () => {
    expect(makesExcludeVehicle(["nissan"], "Toyota")).toBe(true);
    expect(makesExcludeVehicle(["toyota", "nissan"], "Toyota")).toBe(false);
    expect(makesExcludeVehicle([], "Toyota")).toBe(false);
  });

  it("with a Toyota vehicle selected, other makes still count their own parts, not 0", () => {
    const counts = facetCounts(PARTS, { ...EMPTY_QUERY, vehicle: PRADO.vehicleSlug });
    expect(counts.make.nissan).toBe(1);
    expect(counts.make.toyota).toBe(2);
  });
});

describe("product card", () => {
  it("stock text says where it ships from, or the warranty for devices", () => {
    expect(stockText(PADS)).toBe("In stock, ships in 24h");
    expect(stockText({ ...PADS, stockLocation: "dubai" })).toBe("In stock in Dubai");
    expect(stockText(LAPTOP_16)).toBe("In stock, 6-month warranty");
  });

  it("links to /country/top-level-category/slug and hides the price of quote items", () => {
    const card = toProductCard(PADS, paths("ke"));
    expect(card.href).toBe("/ke/brakes/front-brake-pads-prado-150");
    expect(card.detail).toBe("2009–2023, 04465-60320");
    expect(toProductCard({ ...PADS, quoteRequired: true }, paths("ke")).quoteOnly).toBe(true);
  });
});

describe("vehicle finder helpers", () => {
  const vehicles = [
    { slug: "short", chassisCodes: ["GRJ15"] },
    { slug: "prado", chassisCodes: ["GRJ150", "KDJ150"] },
  ];

  it("matches a chassis number by its longest code", () => {
    expect(findVehicleByChassis(vehicles, "grj150-0012345")?.slug).toBe("prado");
    expect(findVehicleByChassis(vehicles, "XYZ")).toBeUndefined();
  });

  it("lists years newest first", () => {
    expect(vehicleYears({ yearFrom: 2020, yearTo: 2023 })).toEqual([2023, 2022, 2021, 2020]);
  });

  it("skips vehicles with no chassis codes (makes the owner has not filled in yet)", () => {
    expect(findVehicleByChassis([{ slug: "ranger", chassisCodes: [] }], "PX123")).toBeUndefined();
  });
});

describe("makes in page copy (D-58)", () => {
  it("lists each make once, in vehicle sort order", () => {
    expect(vehicleMakes([{ make: "Toyota" }, { make: "Toyota" }, { make: "Lexus" }, { make: "Ford" }])).toEqual(["Toyota", "Lexus", "Ford"]);
  });

  it("names up to four makes, then says 'and more'", () => {
    expect(makesPhrase(["Toyota"])).toBe("Toyota");
    expect(makesPhrase(["Toyota", "Lexus", "Nissan"])).toBe("Toyota, Lexus and Nissan");
    expect(makesPhrase(["Toyota", "Lexus", "Nissan", "Mitsubishi", "Mazda"])).toBe("Toyota, Lexus, Nissan, Mitsubishi and more");
    expect(makesPhrase([])).toBe("all major makes");
  });

});

describe("page titles fit without clipping", () => {
  it("falls back to the shorter wording when the long one would be cut", () => {
    expect(fittingTitle("Brakes for 4x4s in Kenya", "Brakes for 4x4s")).toBe("Brakes for 4x4s in Kenya");
    expect(fittingTitle("Gearboxes & transmission for 4x4s in Kenya", "Gearboxes & transmission for 4x4s")).toBe("Gearboxes & transmission for 4x4s");
  });
});

describe("SAMPLE catalogue follows owner decisions", () => {
  it("sells phones from Samsung and Apple only (D-60)", () => {
    const phoneBrands = new Set(SAMPLE_PRODUCTS.filter((product) => product.deviceType === "phone").map((product) => product.brand));
    expect([...phoneBrands].every((brand) => (PHONE_BRANDS as readonly string[]).includes(brand))).toBe(true);
  });

  it("covers the client's makes and has a gearbox category (D-58, D-61)", () => {
    const makes = new Set(SAMPLE_VEHICLES.map((vehicle) => vehicle.make));
    for (const make of ["Toyota", "Lexus", "Mazda", "Mercedes-Benz", "Ford", "Suzuki"]) expect(makes.has(make)).toBe(true);
    expect(SAMPLE_CATEGORIES.some((category) => category.slug === "gearboxes-transmission")).toBe(true);
  });
});

describe("pagination", () => {
  it("lists every page when there are few", () => {
    expect(pageList(1, 3)).toEqual([1, 2, 3]);
  });

  it("uses gaps for many pages", () => {
    expect(pageList(1, 12)).toEqual([1, 2, 3, 4, "gap", 12]);
    expect(pageList(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
    expect(pageList(12, 12)).toEqual([1, "gap", 9, 10, 11, 12]);
  });
});

describe("proxy 404 check (D-42)", () => {
  const index = toRouteIndex({ categories: ["brakes"], products: ["brakes/pads"], vehicles: ["prado"] });

  it("accepts real pages and refuses unknown ones", () => {
    expect(routeExists([], index)).toBe(true);
    expect(routeExists(["shop"], index)).toBe(true);
    expect(routeExists(["brakes"], index)).toBe(true);
    expect(routeExists(["brakes", "pads"], index)).toBe(true);
    expect(routeExists(["vehicles", "prado"], index)).toBe(true);
    expect(routeExists(["nope"], index)).toBe(false);
    expect(routeExists(["brakes", "nope"], index)).toBe(false);
    expect(routeExists(["filters", "pads"], index)).toBe(false);
    expect(routeExists(["shop", "x"], index)).toBe(false);
    expect(routeExists(["vehicles", "nope"], index)).toBe(false);
  });

  it("knows the checkout, order, quote and tracking pages (Phase 4)", () => {
    const real = [["cart"], ["checkout", "delivery"], ["checkout", "payment", "id"], ["checkout", "confirmed", "id"], ["account", "orders", "id"], ["quote", "token"], ["track", "token"]];
    const unknown = [["checkout"], ["checkout", "nope"], ["checkout", "payment"], ["cart", "x"], ["account", "orders"], ["quote"], ["track"], ["track", "token", "x"]];
    real.forEach((segments) => expect(routeExists(segments, index), segments.join("/")).toBe(true));
    unknown.forEach((segments) => expect(routeExists(segments, index), segments.join("/")).toBe(false));
  });
});

describe("cart store", () => {
  beforeEach(() => useCartStore.getState().clear());
  const line = { productId: "pads", href: "/ke/brakes/pads", name: "Pads", imageUrl: "/x.webp", unitPriceMinor: 650_000 };

  it("adds, merges the same product and totals", () => {
    useCartStore.getState().add(line, 2);
    useCartStore.getState().add(line);
    const { lines } = useCartStore.getState();
    expect(lines).toHaveLength(1);
    expect(cartCount(lines)).toBe(3);
    expect(cartSubtotal(lines)).toBe(1_950_000);
  });

  it("keeps quantities between 1 and the maximum", () => {
    useCartStore.getState().add(line, 500);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(MAX_LINE_QUANTITY);
    useCartStore.getState().setQuantity("pads", 0);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(1);
  });
});
