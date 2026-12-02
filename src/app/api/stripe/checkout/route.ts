import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getCatalogProductBySlug } from "@/lib/catalogStore";
import { calculateDynamicShippingQuote } from "@/lib/shippingStore";
import { saveOrder, type OrderRecord, type OrderLineItem } from "@/lib/orders";
import { isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import type { ShippingMethodId } from "@/lib/shipping";

interface CheckoutItem {
  productId: string;
  variant?: string;
  quantity: number;
}

interface CheckoutBody {
  items: CheckoutItem[];
  customer: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    stateOrProvince: string;
    postalCode: string;
    countryCode: string;
    giftNote?: string;
  };
  shippingMethod?: ShippingMethodId;
  currency?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutBody;
    const c = body.customer;

    if (!Array.isArray(body.items) || body.items.length === 0)
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });

    if (!c?.fullName?.trim() || !c?.email?.trim() || !c?.countryCode?.trim())
      return NextResponse.json(
        { error: "Name, email, and country are required." },
        { status: 400 }
      );

    const shippingMethod: ShippingMethodId =
      body.shippingMethod === "express" ? "express" : "standard";
    const currency: CurrencyCode =
      body.currency && isCurrencyCode(body.currency) ? body.currency : "USD";

    // Resolve line items
    const resolvedItems: OrderLineItem[] = [];
    let subtotalUsd = 0;
    let totalWeightGrams = 0;
    let hasFragileItems = false;

    for (const raw of body.items) {
      const product = await getCatalogProductBySlug(raw.productId);
      const qty = Math.max(1, Math.min(50, Math.floor(Number(raw.quantity) || 1)));
      if (!product) continue;

      resolvedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variant: raw.variant?.trim() || product.variants[0],
        quantity: qty,
        unitPriceUsd: product.priceUsd,
        weightGrams: product.weightGrams,
        hsCode: product.hsCode,
        image: product.image,
      });

      subtotalUsd += product.priceUsd * qty;
      totalWeightGrams += product.weightGrams * qty;
      if (product.isFragile) hasFragileItems = true;
    }

    if (resolvedItems.length === 0)
      return NextResponse.json({ error: "No valid items." }, { status: 400 });

    const quote = await calculateDynamicShippingQuote({
      subtotalUsd,
      totalWeightGrams,
      hasFragileItems,
      countryCode: c.countryCode,
      method: shippingMethod,
    });

    // Build Stripe line items
    const stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      resolvedItems.map((item) => ({
        price_data: {
          currency: "usd",
          unit_amount: Math.round(item.unitPriceUsd * 100),
          product_data: {
            name: item.name,
            description: `Variant: ${item.variant} · Handmade export from Nepal`,
            ...(item.image.startsWith("/") ? {} : { images: [item.image] }),
            metadata: {
              productId: item.productId,
              hsCode: item.hsCode,
            },
          },
        },
        quantity: item.quantity,
      }));

    // Add shipping as a line item if applicable
    if (quote.shippingUsd > 0) {
      stripeLineItems.push({
        price_data: {
          currency: "usd",
          unit_amount: Math.round(quote.shippingUsd * 100),
          product_data: {
            name: `${quote.country.name} — ${quote.carrierName}`,
            description: `Estimated delivery: ${quote.estimatedDays}. ${quote.country.customsNote}`,
          },
        },
        quantity: 1,
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3005";

    // Pre-create the order in "Awaiting Stripe Payment" status
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `LC-${new Date().getFullYear()}-${randomDigits}`;
    const customsDeclarationId = `EXP-${quote.country.code}-${randomDigits}`;

    const pendingOrder: OrderRecord = {
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "Awaiting Stripe Payment",
      paymentStatus: "pending",
      customer: {
        fullName: c.fullName.trim(),
        email: c.email.trim(),
        phone: c.phone?.trim() || "",
        addressLine1: c.addressLine1?.trim() || "",
        addressLine2: c.addressLine2?.trim() || "",
        city: c.city?.trim() || "",
        stateOrProvince: c.stateOrProvince?.trim() || "",
        postalCode: c.postalCode?.trim() || "",
        countryCode: quote.country.code,
        countryName: quote.country.name,
        giftNote: c.giftNote?.trim() || "",
      },
      currency,
      shippingMethod,
      carrierName: quote.carrierName,
      estimatedDays: quote.estimatedDays,
      totalWeightKg: quote.totalWeightKg,
      subtotalUsd,
      shippingUsd: quote.shippingUsd,
      totalUsd: subtotalUsd + quote.shippingUsd,
      items: resolvedItems,
      customsDeclarationId,
    };

    await saveOrder(pendingOrder);

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: stripeLineItems,
      customer_email: c.email.trim(),
      metadata: {
        orderNumber,
        countryCode: quote.country.code,
        shippingMethod,
      },
      shipping_address_collection: {
        allowed_countries: [
          "AU", "NZ", "US", "GB", "DE", "FR", "IT", "ES", "NL", "SE",
          "CA", "JP", "SG", "AE", "IN", "NP",
        ],
      },
      success_url: `${appUrl}/orders/${orderNumber}?payment=success`,
      cancel_url: `${appUrl}/checkout?cancelled=1`,
    });

    // Save session ID back to order
    await saveOrder({ ...pendingOrder, stripeSessionId: session.id });

    return NextResponse.json({ sessionId: session.id, orderNumber });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal error";
    console.error("[stripe/checkout]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
