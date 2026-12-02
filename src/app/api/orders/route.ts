import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/catalog";
import { isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import {
  getOrderByNumber,
  listRecentOrders,
  saveOrder,
  type OrderLineItem,
  type OrderRecord,
} from "@/lib/orders";
import { calculateShippingQuote, type ShippingMethodId } from "@/lib/shipping";

interface CreateOrderBody {
  items: Array<{ productId: string; variant?: string; quantity: number }>;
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber");

  if (orderNumber) {
    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order });
  }

  const orders = await listRecentOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderBody;

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const c = body.customer;
    if (
      !c?.fullName?.trim() ||
      !c?.email?.trim() ||
      !c?.addressLine1?.trim() ||
      !c?.city?.trim() ||
      !c?.postalCode?.trim() ||
      !c?.countryCode?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required international shipping fields." },
        { status: 400 }
      );
    }

    const resolvedItems: OrderLineItem[] = [];
    let subtotalUsd = 0;
    let totalWeightGrams = 0;
    let hasFragileItems = false;

    for (const rawItem of body.items) {
      const product = getProductBySlug(rawItem.productId);
      const quantity = Math.max(0, Math.min(50, Math.floor(Number(rawItem.quantity) || 0)));
      if (!product || quantity <= 0) continue;

      resolvedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variant: rawItem.variant?.trim() || product.variants[0],
        quantity,
        unitPriceUsd: product.priceUsd,
        weightGrams: product.weightGrams,
        hsCode: product.hsCode,
        image: product.image,
      });

      subtotalUsd += product.priceUsd * quantity;
      totalWeightGrams += product.weightGrams * quantity;
      if (product.isFragile) hasFragileItems = true;
    }

    if (resolvedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid catalog items found in order." },
        { status: 400 }
      );
    }

    const shippingMethod: ShippingMethodId =
      body.shippingMethod === "express" ? "express" : "standard";
    const currency: CurrencyCode =
      body.currency && isCurrencyCode(body.currency) ? body.currency : "AUD";

    const quote = calculateShippingQuote({
      subtotalUsd,
      totalWeightGrams,
      hasFragileItems,
      countryCode: c.countryCode,
      method: shippingMethod,
    });

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `LC-2026-${randomDigits}`;
    const customsDeclarationId = `EXP-${quote.country.code}-${randomDigits}`;

    const order: OrderRecord = {
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "Confirmed — Preparing Export Parcel",
      paymentStatus: "demo",
      customer: {
        fullName: c.fullName.trim(),
        email: c.email.trim(),
        phone: c.phone?.trim() || "",
        addressLine1: c.addressLine1.trim(),
        addressLine2: c.addressLine2?.trim() || "",
        city: c.city.trim(),
        stateOrProvince: c.stateOrProvince?.trim() || "",
        postalCode: c.postalCode.trim(),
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

    await saveOrder(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process order. Please verify your details." },
      { status: 400 }
    );
  }
}
