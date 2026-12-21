/* eslint-disable ts-patterns/no-magic-numbers -- SAMPLE catalogue and shipping placeholders are literal data */
/**
 * SAMPLE data (CLAUDE.md section 11): the products, prices and rates shown in the designs.
 * Shipping rates, duty % and the exchange rate are placeholders ("[rate]", "[x]%" in the designs)
 * and must be replaced by the owner in Admin, Settings, Shipping before launch.
 * Vehicle years are publicly known production ranges, to be checked by the owner.
 */

const KES = 100; // minor units per shilling

export const SAMPLE_SHIPPING_SETTINGS = {
  countryCode: "ke",
  volumetricDivisor: 5000,
  clearingFeeMinor: 500 * KES,
  handlingBp: 0,
  exchangeRate: "35.0000",
  exchangeRateAt: new Date("2026-12-20T00:00:00Z"),
  priceLockMinutes: 30,
  noWeightMeansQuote: true,
  dispatchDaysMin: 1,
  dispatchDaysMax: 2,
  clearingDaysMin: 2,
  clearingDaysMax: 3,
  skipSundaysHolidays: true,
  isSample: true,
} as const;

export const SAMPLE_METHODS = [
  { code: "air_express", name: "Air express", description: "Fastest, tracked flight", rateBasis: "per_kg", rateMinor: 2000 * KES, minChargeMinor: 0, transitDaysMin: 1, transitDaysMax: 2, weightLimitGrams: 30_000, recommended: false, sortOrder: 1 },
  { code: "air_economy", name: "Air economy", description: "Best value for most parts", rateBasis: "per_kg", rateMinor: 1250 * KES, minChargeMinor: 0, transitDaysMin: 2, transitDaysMax: 3, weightLimitGrams: 70_000, recommended: true, sortOrder: 2 },
  { code: "sea_freight", name: "Sea freight", description: "For heavy or bulky items", rateBasis: "per_cbm", rateMinor: 45_000 * KES, minChargeMinor: 1300 * KES, transitDaysMin: 20, transitDaysMax: 30, weightLimitGrams: null, recommended: false, sortOrder: 3 },
  { code: "nairobi_stock", name: "Nairobi stock", description: "Local fee only", rateBasis: "local_only", rateMinor: 0, minChargeMinor: 0, transitDaysMin: 0, transitDaysMax: 0, weightLimitGrams: null, recommended: false, sortOrder: 4 },
] as const;

export const SAMPLE_ZONES = [
  { name: "Nairobi", towns: ["Nairobi"], feeMinor: 350 * KES, daysMin: 0, daysMax: 1, timeLabel: "Same / next day", isPickup: false, pickupPoint: null, sortOrder: 1 },
  { name: "Mombasa, Kisumu, Nakuru, Eldoret", towns: ["Mombasa", "Kisumu", "Nakuru", "Eldoret"], feeMinor: 650 * KES, daysMin: 1, daysMax: 2, timeLabel: "1–2 days", isPickup: false, pickupPoint: null, sortOrder: 2 },
  { name: "Other towns", towns: ["Thika", "Machakos", "Nyeri", "Meru", "Naivasha", "Nanyuki", "Kakamega", "Kericho", "Kitale", "Malindi", "Embu", "Other town"], feeMinor: 850 * KES, daysMin: 2, daysMax: 3, timeLabel: "2–3 days", isPickup: false, pickupPoint: null, sortOrder: 3 },
  { name: "Pickup – Nairobi", towns: ["Pickup in Nairobi"], feeMinor: 0, daysMin: 0, daysMax: 0, timeLabel: "Ready in 2 hours", isPickup: true, pickupPoint: "Industrial Area", sortOrder: 4 },
] as const;

/** Duty groups from the Shipping settings design. Every % is a SAMPLE placeholder. */
export const SAMPLE_DUTY_RATES = [
  { key: "brakes-suspension", name: "Brakes & suspension", dutyBp: 2500, vatBp: 1600, sortOrder: 1 },
  { key: "engine", name: "Engine parts & filters", dutyBp: 2500, vatBp: 1600, sortOrder: 2 },
  { key: "lights-electrical", name: "Lights & electrical", dutyBp: 2500, vatBp: 1600, sortOrder: 3 },
  { key: "off-road", name: "Off-road gear", dutyBp: 2500, vatBp: 1600, sortOrder: 4 },
  { key: "laptops", name: "Laptops", dutyBp: 2500, vatBp: 1600, sortOrder: 5 },
  { key: "phones", name: "Phones", dutyBp: 2500, vatBp: 1600, sortOrder: 6 },
  { key: "tablets-accessories", name: "Tablets & accessories", dutyBp: 2500, vatBp: 1600, sortOrder: 7 },
] as const;

export type DutyKey = (typeof SAMPLE_DUTY_RATES)[number]["key"];

/** Kenyan public holidays (fixed dates, Easter). Gazetted dates such as Idd-ul-Fitr are added by the owner. */
export const SAMPLE_HOLIDAYS = [
  ["2026-01-01", "New Year's Day"], ["2026-04-03", "Good Friday"], ["2026-04-06", "Easter Monday"], ["2026-05-01", "Labour Day"],
  ["2026-06-01", "Madaraka Day"], ["2026-10-10", "Mazingira Day"], ["2026-10-20", "Mashujaa Day"], ["2026-12-12", "Jamhuri Day"],
  ["2026-12-25", "Christmas Day"], ["2026-12-26", "Boxing Day"],
  ["2027-01-01", "New Year's Day"], ["2027-03-26", "Good Friday"], ["2027-03-29", "Easter Monday"], ["2027-05-01", "Labour Day"],
  ["2027-06-01", "Madaraka Day"], ["2027-10-10", "Mazingira Day"], ["2027-10-20", "Mashujaa Day"], ["2027-12-12", "Jamhuri Day"],
  ["2027-12-25", "Christmas Day"], ["2027-12-26", "Boxing Day"],
] as const;

interface SampleCategory {
  readonly slug: string;
  readonly name: string;
  readonly kind: "part" | "device";
  readonly parent?: string;
  readonly duty?: DutyKey;
  readonly imageUrl?: string;
  readonly showInNav?: boolean;
  readonly sortOrder: number;
}

export const SAMPLE_CATEGORIES: readonly SampleCategory[] = [
  { slug: "brakes", name: "Brakes", kind: "part", duty: "brakes-suspension", imageUrl: "/sample/cat-brakes.webp", showInNav: true, sortOrder: 1 },
  { slug: "suspension", name: "Suspension", kind: "part", duty: "brakes-suspension", imageUrl: "/sample/cat-suspension.webp", showInNav: true, sortOrder: 2 },
  { slug: "engine-parts", name: "Engine parts", kind: "part", duty: "engine", imageUrl: "/sample/cat-engine.webp", showInNav: true, sortOrder: 3 },
  { slug: "filters", name: "Filters", kind: "part", duty: "engine", imageUrl: "/sample/cat-filters.webp", showInNav: true, sortOrder: 4 },
  { slug: "electrical", name: "Electrical", kind: "part", duty: "lights-electrical", showInNav: true, sortOrder: 5 },
  { slug: "body-lights", name: "Body & lights", kind: "part", duty: "lights-electrical", imageUrl: "/sample/cat-lights.webp", sortOrder: 6 },
  { slug: "off-road-gear", name: "Off-road gear", kind: "part", duty: "off-road", showInNav: true, sortOrder: 7 },
  // Client profile, 20 Dec 2026 (D-61). Not in the header (design shows six links); listed in Shop filters and search.
  { slug: "gearboxes-transmission", name: "Gearboxes & transmission", kind: "part", duty: "engine", sortOrder: 8 },
  { slug: "brake-pads", name: "Brake pads", kind: "part", parent: "brakes", sortOrder: 1 },
  { slug: "brake-discs", name: "Brake discs", kind: "part", parent: "brakes", sortOrder: 2 },
  { slug: "laptops", name: "Laptops", kind: "device", duty: "laptops", sortOrder: 10 },
  { slug: "phones", name: "Phones", kind: "device", duty: "phones", sortOrder: 11 },
  { slug: "tablets", name: "Tablets", kind: "device", duty: "tablets-accessories", sortOrder: 12 },
  { slug: "accessories", name: "Accessories", kind: "device", duty: "tablets-accessories", sortOrder: 13 },
];

interface SampleVehicle {
  readonly slug: string;
  readonly make: string;
  readonly family: string;
  readonly model: string;
  readonly yearFrom: number;
  readonly yearTo: number;
  readonly chassisCodes: readonly string[];
  readonly featured?: boolean;
  readonly sortOrder: number;
}

export const SAMPLE_VEHICLES: readonly SampleVehicle[] = [
  { slug: "toyota-land-cruiser-prado-150", make: "Toyota", family: "Land Cruiser Prado", model: "Prado 150", yearFrom: 2009, yearTo: 2023, chassisCodes: ["GRJ150", "TRJ150", "KDJ150", "GDJ150"], featured: true, sortOrder: 1 },
  { slug: "toyota-land-cruiser-prado-120", make: "Toyota", family: "Land Cruiser Prado", model: "Prado 120", yearFrom: 2002, yearTo: 2009, chassisCodes: ["KDJ120", "GRJ120", "TRJ120"], sortOrder: 2 },
  { slug: "toyota-land-cruiser-200", make: "Toyota", family: "Land Cruiser 70/200", model: "Land Cruiser 200", yearFrom: 2007, yearTo: 2021, chassisCodes: ["URJ200", "UZJ200", "VDJ200"], featured: true, sortOrder: 3 },
  { slug: "toyota-land-cruiser-70", make: "Toyota", family: "Land Cruiser 70/200", model: "Land Cruiser 70", yearFrom: 2007, yearTo: 2024, chassisCodes: ["VDJ76", "VDJ78", "VDJ79", "GRJ76", "GRJ79"], sortOrder: 4 },
  { slug: "toyota-hilux-vigo", make: "Toyota", family: "Hilux", model: "Hilux Vigo", yearFrom: 2005, yearTo: 2015, chassisCodes: ["KUN25", "KUN26", "GGN25"], featured: true, sortOrder: 5 },
  { slug: "toyota-hilux-revo", make: "Toyota", family: "Hilux", model: "Hilux Revo", yearFrom: 2015, yearTo: 2024, chassisCodes: ["GUN125", "GUN126"], sortOrder: 6 },
  { slug: "toyota-fortuner-an160", make: "Toyota", family: "Fortuner", model: "Fortuner AN160", yearFrom: 2015, yearTo: 2024, chassisCodes: ["GUN156", "TGN156"], featured: true, sortOrder: 7 },
  { slug: "toyota-fortuner-an50", make: "Toyota", family: "Fortuner", model: "Fortuner AN50", yearFrom: 2005, yearTo: 2015, chassisCodes: ["KUN51", "TGN51"], sortOrder: 8 },
  { slug: "toyota-fj-cruiser", make: "Toyota", family: "FJ Cruiser", model: "FJ Cruiser", yearFrom: 2006, yearTo: 2018, chassisCodes: ["GSJ15"], sortOrder: 9 },
  { slug: "toyota-4runner-n280", make: "Toyota", family: "4Runner", model: "4Runner N280", yearFrom: 2009, yearTo: 2024, chassisCodes: ["GRN280", "GRN285"], sortOrder: 10 },
  { slug: "lexus-lx570", make: "Lexus", family: "LX", model: "LX570", yearFrom: 2007, yearTo: 2021, chassisCodes: ["URJ201"], sortOrder: 11 },
  { slug: "lexus-gx460", make: "Lexus", family: "GX", model: "GX460", yearFrom: 2009, yearTo: 2023, chassisCodes: ["URJ150"], sortOrder: 19 },
  { slug: "nissan-navara-d40", make: "Nissan", family: "Navara", model: "Navara D40", yearFrom: 2005, yearTo: 2015, chassisCodes: ["D40"], featured: true, sortOrder: 12 },
  { slug: "nissan-patrol-y61", make: "Nissan", family: "Patrol", model: "Patrol Y61", yearFrom: 1997, yearTo: 2016, chassisCodes: ["Y61"], featured: true, sortOrder: 13 },
  { slug: "mitsubishi-pajero-v80", make: "Mitsubishi", family: "Pajero", model: "Pajero V80", yearFrom: 2006, yearTo: 2021, chassisCodes: ["V87W", "V97W", "V98W"], featured: true, sortOrder: 14 },
  { slug: "mitsubishi-pajero-sport", make: "Mitsubishi", family: "Pajero", model: "Pajero Sport", yearFrom: 2008, yearTo: 2021, chassisCodes: ["KH4W", "KG4W", "QE2T"], sortOrder: 15 },
  { slug: "isuzu-d-max", make: "Isuzu", family: "D-Max", model: "D-Max", yearFrom: 2012, yearTo: 2020, chassisCodes: ["TFR86", "TFS86"], featured: true, sortOrder: 16 },
  { slug: "subaru-forester", make: "Subaru", family: "Forester", model: "Forester", yearFrom: 2013, yearTo: 2023, chassisCodes: ["SJ5", "SJG", "SK9"], sortOrder: 17 },
  { slug: "honda-cr-v", make: "Honda", family: "CR-V", model: "CR-V", yearFrom: 2012, yearTo: 2022, chassisCodes: ["RM1", "RM4", "RW1"], sortOrder: 20 },
  // Makes from the client profile, 20 Dec 2026 (D-58). Chassis prefixes left empty where not confirmed; the owner adds them in Admin.
  { slug: "mazda-bt-50", make: "Mazda", family: "BT-50", model: "BT-50", yearFrom: 2011, yearTo: 2020, chassisCodes: [], sortOrder: 21 },
  { slug: "mercedes-benz-g-class-w463", make: "Mercedes-Benz", family: "G-Class", model: "G-Class W463", yearFrom: 1990, yearTo: 2018, chassisCodes: ["WDB463"], sortOrder: 22 },
  { slug: "ford-ranger-px", make: "Ford", family: "Ranger", model: "Ranger PX", yearFrom: 2011, yearTo: 2022, chassisCodes: [], sortOrder: 23 },
  { slug: "suzuki-jimny-jb74", make: "Suzuki", family: "Jimny", model: "Jimny JB74", yearFrom: 2018, yearTo: 2024, chassisCodes: ["JB74W"], sortOrder: 24 },
];

interface SampleImage {
  readonly url: string;
  readonly width: number;
  readonly height: number;
}

const IMG = {
  brakepads: { url: "/sample/p-brakepads.webp", width: 344, height: 208 },
  disc: { url: "/sample/p-disc.webp", width: 324, height: 212 },
  brakes: { url: "/sample/cat-brakes.webp", width: 240, height: 243 },
  oilfilter: { url: "/sample/p-oilfilter.webp", width: 312, height: 208 },
  shocks: { url: "/sample/p-shocks.webp", width: 324, height: 208 },
  battery: { url: "/sample/p-battery.webp", width: 324, height: 208 },
  sparkplugs: { url: "/sample/p-sparkplugs.webp", width: 344, height: 212 },
  airfilter: { url: "/sample/p-airfilter.webp", width: 312, height: 212 },
  headlight: { url: "/sample/p-headlight.webp", width: 324, height: 212 },
  engine: { url: "/sample/cat-engine.webp", width: 240, height: 243 },
  laptopRed: { url: "/sample/laptop-red.svg", width: 320, height: 240 },
  laptopBlue: { url: "/sample/laptop-blue.svg", width: 320, height: 240 },
  laptopAmber: { url: "/sample/laptop-amber.svg", width: 320, height: 240 },
  laptopSilver: { url: "/sample/laptop-silver.svg", width: 320, height: 240 },
  phoneRed: { url: "/sample/phone-red.svg", width: 320, height: 240 },
  phonePurple: { url: "/sample/phone-purple.svg", width: 320, height: 240 },
  phoneGreen: { url: "/sample/phone-green.svg", width: 320, height: 240 },
} as const satisfies Record<string, SampleImage>;

export interface SampleProduct {
  readonly slug: string;
  readonly category: string;
  readonly kind: "part" | "device";
  readonly brand: string;
  readonly name: string;
  readonly summary?: string;
  readonly description: string;
  readonly sku: string;
  readonly oemNumber?: string;
  readonly price: number;
  readonly compareAt?: number;
  readonly unitLabel?: string;
  readonly condition: "new_genuine" | "new_aftermarket" | "used_tested" | "new_device" | "ex_uk";
  readonly deviceType?: "laptop" | "phone" | "tablet" | "accessory";
  readonly ramGb?: number;
  readonly storageGb?: number;
  readonly warrantyMonths?: number;
  readonly label?: "genuine" | "best_seller" | "pair" | "new_arrival";
  readonly stockLocation: "nairobi" | "dubai";
  readonly stockQty: number;
  readonly parcel?: readonly [weightGrams: number, lengthMm: number, widthMm: number, heightMm: number];
  readonly quoteRequired?: boolean;
  readonly featured?: boolean;
  readonly sortOrder: number;
  readonly images: readonly SampleImage[];
  readonly specs: readonly (readonly [string, string])[];
  /** Vehicle slug and years. */
  readonly fits?: readonly (readonly [string, number, number])[];
}

export const SAMPLE_PRODUCTS: readonly SampleProduct[] = [
  {
    slug: "prado-150-front-brake-pads", category: "brake-pads", kind: "part", brand: "Toyota", name: "Front Brake Pads - Toyota Land Cruiser Prado 150",
    description: "Genuine Toyota front brake pads for the Land Cruiser Prado 150. Built for heavy 4x4 use: rough roads, towing and long-distance safaris. Low dust, quiet braking and long life. Sold as a set of 4 for the front axle.",
    sku: "4PC-TOY-PRD-BP-01", oemNumber: "04465-60320", price: 6500, compareAt: 7800, unitLabel: "set of 4", condition: "new_genuine", label: "genuine",
    stockLocation: "nairobi", stockQty: 12, parcel: [2100, 300, 200, 100], featured: true, sortOrder: 1,
    images: [IMG.brakepads, IMG.disc, IMG.brakepads, IMG.brakes],
    specs: [["Position", "Front axle"], ["Material", "Ceramic / semi-metallic"], ["Quantity", "Set of 4"], ["OEM number", "04465-60320"], ["Origin", "Japan, via Dubai"]],
    fits: [["toyota-land-cruiser-prado-150", 2009, 2023], ["toyota-fj-cruiser", 2010, 2018], ["toyota-4runner-n280", 2010, 2023], ["lexus-gx460", 2010, 2023]],
  },
  {
    slug: "hilux-prado-fortuner-oil-filter", category: "filters", kind: "part", brand: "Toyota", name: "Oil Filter - Hilux / Prado / Fortuner", summary: "1KD, 2KD, 1GD engines",
    description: "Genuine Toyota oil filter for diesel Hilux, Prado and Fortuner engines (1KD, 2KD and 1GD).",
    sku: "4PC-TOY-OF-01", price: 1450, condition: "new_genuine", label: "best_seller", stockLocation: "nairobi", stockQty: 40, parcel: [400, 120, 100, 100], featured: true, sortOrder: 2,
    images: [IMG.oilfilter], specs: [["Engines", "1KD, 2KD, 1GD"], ["Origin", "Japan, via Dubai"]],
    fits: [["toyota-hilux-vigo", 2005, 2015], ["toyota-hilux-revo", 2015, 2024], ["toyota-land-cruiser-prado-150", 2009, 2023], ["toyota-fortuner-an50", 2005, 2015], ["toyota-fortuner-an160", 2015, 2024]],
  },
  {
    slug: "navara-d40-front-shock-absorbers-pair", category: "suspension", kind: "part", brand: "Nissan", name: "Front Shock Absorbers (pair) - Navara D40",
    description: "Front shock absorbers for the Nissan Navara D40, sold as a pair.",
    sku: "4PC-NIS-NAV-SA-01", price: 24_500, unitLabel: "pair", condition: "new_aftermarket", label: "pair", stockLocation: "dubai", stockQty: 6, parcel: [9000, 700, 250, 200], featured: true, sortOrder: 3,
    images: [IMG.shocks], specs: [["Position", "Front"], ["Quantity", "Pair"]], fits: [["nissan-navara-d40", 2005, 2015]],
  },
  {
    slug: "cr-v-battery-12v-70ah", category: "electrical", kind: "part", brand: "Honda", name: "Battery 12V 70Ah - CR-V",
    description: "12V 70Ah battery for the Honda CR-V.",
    sku: "4PC-HON-CRV-BAT-01", price: 13_800, condition: "new_aftermarket", stockLocation: "nairobi", stockQty: 8, parcel: [18_000, 280, 175, 190], featured: true, sortOrder: 4,
    images: [IMG.battery], specs: [["Voltage", "12V"], ["Capacity", "70Ah"]], fits: [["honda-cr-v", 2012, 2022]],
  },
  {
    slug: "forester-iridium-spark-plugs-4", category: "engine-parts", kind: "part", brand: "Subaru", name: "Iridium Spark Plugs (4 pcs) - Forester",
    description: "Iridium spark plugs for the Subaru Forester, set of 4.",
    sku: "4PC-SUB-FOR-SP-01", price: 5600, compareAt: 6400, unitLabel: "set of 4", condition: "new_genuine", label: "genuine", stockLocation: "dubai", stockQty: 20, parcel: [300, 150, 100, 50], featured: true, sortOrder: 5,
    images: [IMG.sparkplugs], specs: [["Type", "Iridium"], ["Quantity", "4 pieces"]], fits: [["subaru-forester", 2013, 2023]],
  },
  {
    slug: "pajero-air-filter", category: "filters", kind: "part", brand: "Mitsubishi", name: "Air Filter - Pajero / Pajero Sport",
    description: "Air filter for the Mitsubishi Pajero and Pajero Sport.",
    sku: "4PC-MIT-PAJ-AF-01", price: 2900, condition: "new_aftermarket", label: "new_arrival", stockLocation: "dubai", stockQty: 15, parcel: [800, 250, 250, 150], featured: true, sortOrder: 6,
    images: [IMG.airfilter], specs: [["Type", "Panel air filter"]], fits: [["mitsubishi-pajero-v80", 2008, 2021], ["mitsubishi-pajero-sport", 2008, 2021]],
  },
  {
    slug: "land-cruiser-200-front-brake-disc", category: "brake-discs", kind: "part", brand: "Toyota", name: "Front Brake Disc - Land Cruiser 200",
    description: "Front brake disc for the Toyota Land Cruiser 200.",
    sku: "4PC-TOY-LC200-BD-01", price: 11_900, condition: "new_genuine", stockLocation: "nairobi", stockQty: 2, parcel: [9500, 380, 380, 80], featured: true, sortOrder: 7,
    images: [IMG.disc], specs: [["Position", "Front axle"], ["Quantity", "1 disc"]], fits: [["toyota-land-cruiser-200", 2008, 2021]],
  },
  {
    slug: "fortuner-led-headlight-right", category: "body-lights", kind: "part", brand: "Toyota", name: "LED Headlight (Right) - Fortuner",
    description: "Right-hand LED headlight unit for the Toyota Fortuner.",
    sku: "4PC-TOY-FOR-HL-R", price: 38_500, condition: "new_genuine", label: "genuine", stockLocation: "dubai", stockQty: 4, parcel: [4500, 700, 450, 350], featured: true, sortOrder: 8,
    images: [IMG.headlight], specs: [["Side", "Right (driver's side in Kenya)"], ["Type", "LED"]], fits: [["toyota-fortuner-an160", 2016, 2020]],
  },
  {
    slug: "prado-120-1kd-engine-used", category: "engine-parts", kind: "part", brand: "Toyota", name: "Complete Engine 1KD - Prado 120 (used, tested)",
    description: "Used, tested 1KD engine for the Prado 120. Heavy item: we price it after you order and send you a quote to pay or decline.",
    sku: "4PC-TOY-PRD120-ENG-01", price: 385_000, condition: "used_tested", stockLocation: "dubai", stockQty: 1, quoteRequired: true, sortOrder: 9,
    images: [IMG.engine], specs: [["Engine", "1KD"], ["Condition", "Used, tested"]], fits: [["toyota-land-cruiser-prado-120", 2002, 2009]],
  },
  // Laptops & phones (screen 7)
  {
    slug: "hp-elitebook-840-g8", category: "laptops", kind: "device", brand: "HP", name: "HP EliteBook 840 G8", summary: "14\", Core i5 11th Gen, 16GB, 512GB SSD",
    description: "Ex-UK HP EliteBook 840 G8, tested and graded.", sku: "4PC-LAP-HP-840G8", price: 58_000, compareAt: 64_000, condition: "ex_uk", deviceType: "laptop", ramGb: 16, storageGb: 512, warrantyMonths: 6,
    stockLocation: "nairobi", stockQty: 5, parcel: [1800, 400, 300, 80], featured: true, sortOrder: 20, images: [IMG.laptopRed],
    specs: [["Screen", "14 inch"], ["Processor", "Intel Core i5, 11th Gen"], ["RAM", "16GB"], ["Storage", "512GB SSD"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "dell-latitude-5420", category: "laptops", kind: "device", brand: "Dell", name: "Dell Latitude 5420", summary: "14\", Core i7, 16GB, 512GB SSD",
    description: "Ex-UK Dell Latitude 5420, tested and graded.", sku: "4PC-LAP-DELL-5420", price: 66_500, condition: "ex_uk", deviceType: "laptop", ramGb: 16, storageGb: 512, warrantyMonths: 6,
    stockLocation: "dubai", stockQty: 4, parcel: [1800, 400, 300, 80], featured: true, sortOrder: 21, images: [IMG.laptopBlue],
    specs: [["Screen", "14 inch"], ["Processor", "Intel Core i7"], ["RAM", "16GB"], ["Storage", "512GB SSD"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "samsung-galaxy-a55-5g", category: "phones", kind: "device", brand: "Samsung", name: "Samsung Galaxy A55 5G", summary: "128GB, 8GB RAM, Dual SIM",
    description: "Brand new Samsung Galaxy A55 5G.", sku: "4PC-PHN-SAM-A55", price: 47_900, condition: "new_device", deviceType: "phone", ramGb: 8, storageGb: 128, warrantyMonths: 6, label: "new_arrival",
    stockLocation: "nairobi", stockQty: 10, parcel: [400, 200, 120, 60], featured: true, sortOrder: 22, images: [IMG.phoneRed],
    specs: [["Storage", "128GB"], ["RAM", "8GB"], ["SIM", "Dual SIM"], ["Network", "5G"], ["Condition", "Brand new"], ["Warranty", "6 months"]],
  },
  {
    slug: "iphone-13-128gb", category: "phones", kind: "device", brand: "Apple", name: "iPhone 13", summary: "128GB, Unlocked, Battery 90%+",
    description: "Ex-UK iPhone 13, unlocked, battery health 90% or more.", sku: "4PC-PHN-APL-IP13", price: 62_000, compareAt: 68_000, condition: "ex_uk", deviceType: "phone", ramGb: 4, storageGb: 128, warrantyMonths: 6,
    stockLocation: "dubai", stockQty: 6, parcel: [400, 200, 120, 60], featured: true, sortOrder: 23, images: [IMG.phonePurple],
    specs: [["Storage", "128GB"], ["Network", "Unlocked"], ["Battery health", "90% or more"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "lenovo-thinkpad-t14", category: "laptops", kind: "device", brand: "Lenovo", name: "Lenovo ThinkPad T14", summary: "14\", Ryzen 5 Pro, 16GB, 256GB SSD",
    description: "Ex-UK Lenovo ThinkPad T14, tested and graded.", sku: "4PC-LAP-LEN-T14", price: 52_500, condition: "ex_uk", deviceType: "laptop", ramGb: 16, storageGb: 256, warrantyMonths: 6,
    stockLocation: "nairobi", stockQty: 5, parcel: [1700, 400, 300, 80], sortOrder: 24, images: [IMG.laptopAmber],
    specs: [["Screen", "14 inch"], ["Processor", "AMD Ryzen 5 Pro"], ["RAM", "16GB"], ["Storage", "256GB SSD"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "iphone-14-128gb", category: "phones", kind: "device", brand: "Apple", name: "iPhone 14", summary: "128GB, Unlocked, Battery 90%+",
    description: "Ex-UK iPhone 14, unlocked, battery health 90% or more.", sku: "4PC-PHN-APL-IP14", price: 74_500, condition: "ex_uk", deviceType: "phone", ramGb: 6, storageGb: 128, warrantyMonths: 6, label: "new_arrival",
    stockLocation: "nairobi", stockQty: 5, parcel: [400, 200, 120, 60], sortOrder: 25, images: [IMG.phoneGreen],
    specs: [["Storage", "128GB"], ["Network", "Unlocked"], ["Battery health", "90% or more"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "macbook-air-m1-13", category: "laptops", kind: "device", brand: "Apple", name: "MacBook Air M1 13\"", summary: "8GB, 256GB SSD, Space Grey",
    description: "Ex-UK MacBook Air with the M1 chip, tested and graded.", sku: "4PC-LAP-APL-MBA-M1", price: 89_000, compareAt: 96_000, condition: "ex_uk", deviceType: "laptop", ramGb: 8, storageGb: 256, warrantyMonths: 6,
    stockLocation: "dubai", stockQty: 4, parcel: [1300, 350, 250, 60], sortOrder: 26, images: [IMG.laptopSilver],
    specs: [["Screen", "13 inch"], ["Chip", "Apple M1"], ["RAM", "8GB"], ["Storage", "256GB SSD"], ["Colour", "Space Grey"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
  {
    slug: "samsung-galaxy-s22", category: "phones", kind: "device", brand: "Samsung", name: "Samsung Galaxy S22", summary: "128GB, 8GB RAM, 5G",
    description: "Ex-UK Samsung Galaxy S22.", sku: "4PC-PHN-SAM-S22", price: 54_900, condition: "ex_uk", deviceType: "phone", ramGb: 8, storageGb: 128, warrantyMonths: 6,
    stockLocation: "nairobi", stockQty: 2, parcel: [400, 200, 120, 60], sortOrder: 27, images: [IMG.phoneRed],
    specs: [["Storage", "128GB"], ["RAM", "8GB"], ["Network", "5G"], ["Condition", "Ex-UK, graded"], ["Warranty", "6 months"]],
  },
];

/** Phones are Samsung and Apple only (owner, 20 Dec 2026, D-60). */
export const PHONE_BRANDS = ["Samsung", "Apple"] as const;

/** Sample products removed after an owner decision; the seed deletes them from databases seeded earlier. */
export const RETIRED_SAMPLE_SLUGS = ["tecno-camon-30"] as const;

export const MINOR_PER_SHILLING = KES;
