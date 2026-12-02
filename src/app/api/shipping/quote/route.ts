import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/catalog";
import { convertFromUsd, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { calculateShippingQuote, type ShippingMethodId } from "@/lib/shipping";

interface QuoteItemInput {
  productId: string;
  quantity: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      items?: QuoteItemInput[];
      countryCode?: string;
      method?: ShippingMethodId;
      currency?: string;
    };

    const items = Array.isArray(body.items) ? body.items : [];
    const countryCode = typeof body.countryCode === "string" ? body.countryCode : "AU";
    const method: ShippingMethodId = body.method === "express" ? "express" : "standard";
    const currency: CurrencyCode =
      typeof body.currency === "string" && isCurrencyCode(body.currency)
        ? body.currency
        : "AUD";

    let subtotalUsd = 0;
    let totalWeightGrams = 0;
    let hasFragileItems = false;

    for (const item of items) {
      const product = getProductBySlug(item.productId);
      const qty = Math.max(0, Math.min(50, Math.floor(Number(item.quantity) || 0)));
      if (!product || qty <= 0) continue;
      subtotalUsd += product.priceUsd * qty;
      totalWeightGrams += product.weightGrams * qty;
      if (product.isFragile) hasFragileItems = true;
    }

    const quote = calculateShippingQuote({
      subtotalUsd,
      totalWeightGrams,
      hasFragileItems,
      countryCode,
      method,
    });

    const totalUsd = subtotalUsd + quote.shippingUsd;

    return NextResponse.json({
      quote,
      currency,
      totals: {
        subtotalUsd,
        shippingUsd: quote.shippingUsd,
        totalUsd,
        subtotalConverted: convertFromUsd(subtotalUsd, currency),
        shippingConverted: convertFromUsd(quote.shippingUsd, currency),
        totalConverted: convertFromUsd(totalUsd, currency),
        subtotalFormatted: formatMoney(subtotalUsd, currency),
        shippingFormatted:
          quote.shippingUsd === 0 ? "FREE" : formatMoney(quote.shippingUsd, currency),
        totalFormatted: formatMoney(totalUsd, currency),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid shipping quote request payload." },
      { status: 400 }
    );
  }
}
