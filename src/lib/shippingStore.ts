import { promises as fs } from "fs";
import path from "path";
import {
  FREE_STANDARD_SHIPPING_USD,
  SHIPPING_COUNTRIES,
  calculateShippingQuote,
  type ShippingCountry,
  type ShippingQuoteInput,
  type ShippingQuoteResult,
} from "./shipping";

export interface ShippingConfigData {
  freeStandardShippingUsd: number;
  countries: ShippingCountry[];
}

const DATA_DIR = process.env.VERCEL
  ? "/tmp/loom-and-clay-data"
  : path.join(process.cwd(), "data");
const SHIPPING_FILE = path.join(DATA_DIR, "shipping.json");

let memoryShipping: ShippingConfigData | null = null;

async function writeShippingConfig(data: ShippingConfigData): Promise<void> {
  memoryShipping = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SHIPPING_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Graceful fallback
  }
}

export async function getShippingConfig(): Promise<ShippingConfigData> {
  try {
    const raw = await fs.readFile(SHIPPING_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<ShippingConfigData>;
    if (
      Array.isArray(parsed.countries) &&
      typeof parsed.freeStandardShippingUsd === "number"
    ) {
      memoryShipping = {
        freeStandardShippingUsd: parsed.freeStandardShippingUsd,
        countries: parsed.countries,
      };
      return memoryShipping;
    }
  } catch {
    // Seed initial shipping config
  }

  if (memoryShipping) return memoryShipping;

  const seeded: ShippingConfigData = {
    freeStandardShippingUsd: FREE_STANDARD_SHIPPING_USD,
    countries: [...SHIPPING_COUNTRIES],
  };
  await writeShippingConfig(seeded);
  return seeded;
}

export async function updateShippingConfig(
  patch: Partial<ShippingConfigData>
): Promise<ShippingConfigData> {
  const current = await getShippingConfig();
  const next: ShippingConfigData = {
    freeStandardShippingUsd:
      patch.freeStandardShippingUsd !== undefined
        ? Math.max(0, Number(patch.freeStandardShippingUsd))
        : current.freeStandardShippingUsd,
    countries: Array.isArray(patch.countries)
      ? patch.countries
      : current.countries,
  };
  await writeShippingConfig(next);
  return next;
}

export async function updateShippingCountry(
  code: string,
  patch: Partial<ShippingCountry>
): Promise<ShippingConfigData | null> {
  const current = await getShippingConfig();
  const idx = current.countries.findIndex(
    (c) => c.code.toUpperCase() === code.toUpperCase()
  );
  if (idx === -1) return null;

  const nextCountries = [...current.countries];
  nextCountries[idx] = {
    ...nextCountries[idx],
    ...patch,
    code: nextCountries[idx].code,
  };
  return updateShippingConfig({ countries: nextCountries });
}

export async function calculateDynamicShippingQuote(
  input: ShippingQuoteInput
): Promise<ShippingQuoteResult> {
  const cfg = await getShippingConfig();
  const country =
    cfg.countries.find((c) => c.code === input.countryCode.toUpperCase()) ??
    cfg.countries[0];

  const baseResult = calculateShippingQuote(input);
  const weightKg = baseResult.totalWeightKg;
  const qualifiesFreeStandard = input.subtotalUsd >= cfg.freeStandardShippingUsd;
  const amountToFreeStandardUsd = Math.max(
    0,
    Math.round((cfg.freeStandardShippingUsd - input.subtotalUsd) * 100) / 100
  );
  const fragilePackingUsd = input.hasFragileItems ? 6 : 0;

  let shippingUsd = 0;
  if (input.method === "standard") {
    shippingUsd =
      qualifiesFreeStandard || input.subtotalUsd === 0
        ? 0
        : Math.round(
            country.baseStandardUsd +
              weightKg * country.perKgStandardUsd +
              fragilePackingUsd
          );
  } else {
    shippingUsd =
      input.subtotalUsd === 0
        ? 0
        : Math.round(
            country.baseExpressUsd +
              weightKg * country.perKgExpressUsd +
              fragilePackingUsd
          );
  }

  return {
    country,
    method: input.method,
    totalWeightKg: weightKg,
    shippingUsd,
    fragilePackingUsd:
      qualifiesFreeStandard && input.method === "standard" ? 0 : fragilePackingUsd,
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
