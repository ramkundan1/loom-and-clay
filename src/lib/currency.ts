export type CurrencyCode = "AUD" | "USD" | "EUR" | "GBP" | "CAD" | "JPY" | "NPR";

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  symbol: string;
  flag: string;
  rateFromUsd: number;
  decimals: number;
  countryHint: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  AUD: {
    code: "AUD",
    name: "Australian Dollar",
    symbol: "A$",
    flag: "🇦🇺",
    rateFromUsd: 1.54,
    decimals: 2,
    countryHint: "Australia",
  },
  USD: {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    flag: "🇺🇸",
    rateFromUsd: 1.0,
    decimals: 2,
    countryHint: "United States",
  },
  EUR: {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    flag: "🇪🇺",
    rateFromUsd: 0.94,
    decimals: 2,
    countryHint: "Europe",
  },
  GBP: {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    flag: "🇬🇧",
    rateFromUsd: 0.79,
    decimals: 2,
    countryHint: "United Kingdom",
  },
  CAD: {
    code: "CAD",
    name: "Canadian Dollar",
    symbol: "CA$",
    flag: "🇨🇦",
    rateFromUsd: 1.4,
    decimals: 2,
    countryHint: "Canada",
  },
  JPY: {
    code: "JPY",
    name: "Japanese Yen",
    symbol: "¥",
    flag: "🇯🇵",
    rateFromUsd: 153,
    decimals: 0,
    countryHint: "Japan",
  },
  NPR: {
    code: "NPR",
    name: "Nepalese Rupee",
    symbol: "रू ",
    flag: "🇳🇵",
    rateFromUsd: 135,
    decimals: 0,
    countryHint: "Nepal (Origin)",
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export function convertFromUsd(usdAmount: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  const raw = usdAmount * cfg.rateFromUsd;
  if (cfg.decimals === 0) {
    return Math.round(raw);
  }
  return Math.round(raw * 100) / 100;
}

export function formatMoney(usdAmount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  const converted = convertFromUsd(usdAmount, cfg.code);
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  return `${cfg.symbol}${formatted}`;
}

export function isCurrencyCode(value: string): value is CurrencyCode {
  return value in CURRENCIES;
}
