import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Plane,
  FileCheck2,
  ArrowLeft,
  Package,
} from "lucide-react";
import { getOrderByNumber } from "@/lib/orders";
import { formatMoney } from "@/lib/currency";
import { getCountryByCode } from "@/lib/shipping";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Package className="mx-auto h-10 w-10 text-[var(--muted)]" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-[var(--foreground)]">
          Order {orderNumber} not found
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Double-check your order reference number or browse recent orders.
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-6 py-2.5 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Order Lookup
        </Link>
      </div>
    );
  }

  const country = getCountryByCode(order.customer.countryCode);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" />
        All Orders
      </Link>

      {/* Confirmation Banner */}
      <div className="mt-6 rounded-3xl border border-[#CFE0D2] bg-[#F2F7F3] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[var(--sage)]" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sage)]">
                {order.status}
              </span>
              <h1 className="mt-1 font-display text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                Thank you, {order.customer.fullName}!
              </h1>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Order{" "}
                <strong className="font-mono text-[var(--foreground)]">
                  {order.orderNumber}
                </strong>{" "}
                is queued at our artisan packing guild for dispatch to{" "}
                <strong>
                  {country.flag} {order.customer.countryName}
                </strong>
                .
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white px-4 py-3 text-right shadow-xs">
            <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
              Order Total ({order.currency})
            </div>
            <div className="font-display text-2xl font-semibold text-[var(--foreground)]">
              {formatMoney(order.totalUsd, order.currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Shipping & Customs Details */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Plane className="h-4 w-4" />
            International Delivery Details
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
            {order.carrierName}
          </p>
          <p className="text-xs text-[var(--muted)]">
            Estimated Transit: {order.estimatedDays} · Weight:{" "}
            {order.totalWeightKg} kg
          </p>
          <div className="mt-4 border-t border-[var(--border)] pt-4 text-sm text-[var(--foreground)]">
            <p className="font-medium">{order.customer.fullName}</p>
            <p className="text-[var(--muted)]">{order.customer.addressLine1}</p>
            {order.customer.addressLine2 && (
              <p className="text-[var(--muted)]">{order.customer.addressLine2}</p>
            )}
            <p className="text-[var(--muted)]">
              {order.customer.city}, {order.customer.stateOrProvince}{" "}
              {order.customer.postalCode}
            </p>
            <p className="font-medium">
              {country.flag} {order.customer.countryName}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--sage)]">
            <FileCheck2 className="h-4 w-4" />
            Export Customs &amp; Biosecurity Manifest
          </div>
          <p className="mt-3 text-sm text-[var(--foreground)]">
            Declaration Ref:{" "}
            <span className="font-mono font-semibold">
              {order.customsDeclarationId}
            </span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            {country.customsNote}
          </p>
          <div className="mt-4 rounded-2xl bg-[var(--surface)] p-3.5 text-xs text-[var(--foreground)]">
            Every item is declared with its commercial Harmonized System (HS)
            tariff code and signed craft origin certificate.
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="mt-6 rounded-3xl border border-[var(--border)] bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
          Packed Items &amp; HS Tariff Codes
        </h2>

        <div className="mt-4 divide-y divide-[var(--border)]">
          {order.items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex items-center gap-3.5">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={112}
                  height={112}
                  className="h-14 w-14 rounded-xl bg-[var(--surface)] object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {item.variant} · Qty {item.quantity} · {item.weightGrams * item.quantity}g · HS{" "}
                    <span className="font-mono">{item.hsCode}</span>
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {formatMoney(item.unitPriceUsd * item.quantity, order.currency)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-4 text-sm">
          <div className="flex justify-between text-[var(--muted)]">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotalUsd, order.currency)}</span>
          </div>
          <div className="flex justify-between text-[var(--muted)]">
            <span>International Shipping</span>
            <span>
              {order.shippingUsd === 0
                ? "FREE"
                : formatMoney(order.shippingUsd, order.currency)}
            </span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-[var(--foreground)]">
            <span>Total Paid ({order.currency})</span>
            <span>{formatMoney(order.totalUsd, order.currency)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
