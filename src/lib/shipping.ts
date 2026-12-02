export type ShippingMethodId = "standard" | "express";

export interface ShippingCountry {
  code: string;
  name: string;
  flag: string;
  zone: "Oceania" | "North America" | "Europe & UK" | "Asia-Pacific" | "Middle East" | "Global";
  baseStandardUsd: number;
  perKgStandardUsd: number;
  baseExpressUsd: number;
  perKgExpressUsd: number;
  standardDays: string;
  expressDays: string;
  customsNote: string;
  defaultCurrency: "AUD" | "USD" | "EUR" | "GBP" | "CAD" | "JPY";
}

export const SHIPPING_COUNTRIES: ShippingCountry[] = [
  {
    code: "AU",
    name: "Australia",
    flag: "🇦🇺",
    zone: "Oceania",
    baseStandardUsd: 18,
    perKgStandardUsd: 11,
    baseExpressUsd: 32,
    perKgExpressUsd: 16,
    standardDays: "8–12 business days",
    expressDays: "4–6 business days",
    customsNote: "Orders under A$1,000 enter Australia duty-free; wooden goods are heat-treated for biosecurity.",
    defaultCurrency: "AUD",
  },
  {
    code: "NZ",
    name: "New Zealand",
    flag: "🇳🇿",
    zone: "Oceania",
    baseStandardUsd: 20,
    perKgStandardUsd: 12,
    baseExpressUsd: 35,
    perKgExpressUsd: 17,
    standardDays: "9–14 business days",
    expressDays: "4–7 business days",
    customsNote: "Includes MPI-compliant timber & natural wool export declaration.",
    defaultCurrency: "AUD",
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    zone: "North America",
    baseStandardUsd: 19,
    perKgStandardUsd: 12,
    baseExpressUsd: 34,
    perKgExpressUsd: 17,
    standardDays: "9–14 business days",
    expressDays: "4–6 business days",
    customsNote: "Commercial invoice & HS codes included for smooth US CBP clearance.",
    defaultCurrency: "USD",
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    zone: "Europe & UK",
    baseStandardUsd: 18,
    perKgStandardUsd: 11,
    baseExpressUsd: 31,
    perKgExpressUsd: 16,
    standardDays: "8–13 business days",
    expressDays: "3–5 business days",
    customsNote: "UK VAT & artisan craft origin documentation prepared at dispatch.",
    defaultCurrency: "GBP",
  },
  {
    code: "DE",
    name: "Germany & EU",
    flag: "🇪🇺",
    zone: "Europe & UK",
    baseStandardUsd: 19,
    perKgStandardUsd: 11,
    baseExpressUsd: 33,
    perKgExpressUsd: 16,
    standardDays: "9–14 business days",
    expressDays: "4–6 business days",
    customsNote: "Dispatched with EORI-ready commercial invoice & handmade origin certificate.",
    defaultCurrency: "EUR",
  },
  {
    code: "CA",
    name: "Canada",
    flag: "🇨🇦",
    zone: "North America",
    baseStandardUsd: 20,
    perKgStandardUsd: 12,
    baseExpressUsd: 35,
    perKgExpressUsd: 18,
    standardDays: "10–15 business days",
    expressDays: "4–7 business days",
    customsNote: "Tracked air delivery via Canada Post / DHL Express.",
    defaultCurrency: "CAD",
  },
  {
    code: "JP",
    name: "Japan",
    flag: "🇯🇵",
    zone: "Asia-Pacific",
    baseStandardUsd: 15,
    perKgStandardUsd: 9,
    baseExpressUsd: 26,
    perKgExpressUsd: 14,
    standardDays: "6–10 business days",
    expressDays: "3–4 business days",
    customsNote: "Direct regional air cargo with artisan craft HS classification.",
    defaultCurrency: "JPY",
  },
  {
    code: "SG",
    name: "Singapore",
    flag: "🇸🇬",
    zone: "Asia-Pacific",
    baseStandardUsd: 14,
    perKgStandardUsd: 8,
    baseExpressUsd: 24,
    perKgExpressUsd: 13,
    standardDays: "5–8 business days",
    expressDays: "2–4 business days",
    customsNote: "Fast regional courier with full door-to-door tracking.",
    defaultCurrency: "USD",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    flag: "🇦🇪",
    zone: "Middle East",
    baseStandardUsd: 16,
    perKgStandardUsd: 10,
    baseExpressUsd: 28,
    perKgExpressUsd: 14,
    standardDays: "6–9 business days",
    expressDays: "3–5 business days",
    customsNote: "DHL Express courier with doorstep delivery across all Emirates.",
    defaultCurrency: "USD",
  },
  {
    code: "ROW",
    name: "Other Countries (120+ Destinations)",
    flag: "🌍",
    zone: "Global",
    baseStandardUsd: 24,
    perKgStandardUsd: 14,
    baseExpressUsd: 40,
    perKgExpressUsd: 20,
    standardDays: "12–18 business days",
    expressDays: "5–8 business days",
    customsNote: "Worldwide DHL Express & tracked postal export with HS tariff paperwork.",
    defaultCurrency: "USD",
  },
];

export const FREE_STANDARD_SHIPPING_USD = 180;
export const FRAGILE_CRATING_FEE_USD = 6;

export interface ShippingQuoteInput {
  subtotalUsd: number;
  totalWeightGrams: number;
  hasFragileItems: boolean;
  countryCode: string;
  method: ShippingMethodId;
}

export interface ShippingQuoteResult {
  country: ShippingCountry;
  method: ShippingMethodId;
  totalWeightKg: number;
  shippingUsd: number;
  fragilePackingUsd: number;
  qualifiesFreeStandard: boolean;
  amountToFreeStandardUsd: number;
  estimatedDays: string;
  carrierName: string;
}

export function getCountryByCode(code: string): ShippingCountry {
  return (
    SHIPPING_COUNTRIES.find((c) => c.code === code.toUpperCase()) ??
    SHIPPING_COUNTRIES[0]
  );
}

export function calculateShippingQuote(input: ShippingQuoteInput): ShippingQuoteResult {
  const country = getCountryByCode(input.countryCode);
  const weightKg = Math.max(0.25, Math.round((input.totalWeightGrams / 1000) * 100) / 100);
  const qualifiesFreeStandard = input.subtotalUsd >= FREE_STANDARD_SHIPPING_USD;
  const amountToFreeStandardUsd = Math.max(
    0,
    Math.round((FREE_STANDARD_SHIPPING_USD - input.subtotalUsd) * 100) / 100
  );

  const fragilePackingUsd = input.hasFragileItems ? FRAGILE_CRATING_FEE_USD : 0;

  let shippingUsd = 0;
  if (input.method === "standard") {
    if (qualifiesFreeStandard || input.subtotalUsd === 0) {
      shippingUsd = 0;
    } else {
      shippingUsd = Math.round(
        country.baseStandardUsd + weightKg * country.perKgStandardUsd + fragilePackingUsd
      );
    }
  } else {
    if (input.subtotalUsd === 0) {
      shippingUsd = 0;
    } else {
      shippingUsd = Math.round(
        country.baseExpressUsd + weightKg * country.perKgExpressUsd + fragilePackingUsd
      );
    }
  }

  return {
    country,
    method: input.method,
    totalWeightKg: weightKg,
    shippingUsd,
    fragilePackingUsd: qualifiesFreeStandard && input.method === "standard" ? 0 : fragilePackingUsd,
    qualifiesFreeStandard,
    amountToFreeStandardUsd,
    estimatedDays:
      input.method === "express" ? country.expressDays : country.standardDays,
    carrierName:
      input.method === "express"
        ? "DHL Express Priority Air"
        : "Tracked International Export Air",
  };
}
