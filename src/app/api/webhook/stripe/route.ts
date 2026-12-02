import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import {
  getOrderByStripeSessionId,
  updateOrder,
} from "@/lib/orders";
import { decrementCatalogStock } from "@/lib/catalogStore";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const sig = request.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  let event;
  try {
    const rawBody = await request.arrayBuffer();
    event = stripe.webhooks.constructEvent(
      Buffer.from(rawBody),
      sig,
      webhookSecret
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Webhook signature failed";
    console.error("[webhook] signature error:", msg);
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    try {
      const order = await getOrderByStripeSessionId(session.id);
      if (!order) {
        console.warn("[webhook] No order found for session:", session.id);
        return NextResponse.json({ received: true });
      }

      if (order.paymentStatus === "paid") {
        return NextResponse.json({ received: true }); // idempotent
      }

      // Decrement stock
      if (!order.stockDecremented) {
        await decrementCatalogStock(
          order.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
        );
      }

      await updateOrder(order.orderNumber, {
        status: "Paid — Preparing Export Parcel",
        paymentStatus: "paid",
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : undefined,
        stockDecremented: true,
      });

      console.log(
        `[webhook] Order ${order.orderNumber} marked paid (session: ${session.id})`
      );
    } catch (err) {
      console.error("[webhook] fulfillment error:", err);
      return NextResponse.json({ error: "Fulfillment error" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
