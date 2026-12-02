"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShieldCheck,
  Plane,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  FREE_STANDARD_SHIPPING_USD,
  SHIPPING_COUNTRIES,
} from "@/lib/shipping";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    hydratedCart,
    updateQuantity,
    removeFromCart,
    subtotalUsd,
    totalUsd,
    shippingQuote,
    countryCode,
    setCountryCode,
    shippingMethod,
    setShippingMethod,
    hasFragileItems,
    formatPrice,
  } = useStore();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsCartOpen(false);
    }
    if (isCartOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((subtotalUsd / FREE_STANDARD_SHIPPING_USD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--background)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
              Your Export Parcel
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {hydratedCart.length === 0
                ? "Empty bag"
                : `${shippingQuote.totalWeightKg} kg total parcel weight`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="rounded-full p-2 text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3">
          {shippingQuote.qualifiesFreeStandard ? (
            <p className="text-xs font-medium text-[var(--sage)]">
              ✓ Unlocked <strong>Free Standard International Shipping</strong> to{" "}
              {shippingQuote.country.name}!
            </p>
          ) : (
            <p className="text-xs text-[var(--foreground)]">
              Add{" "}
              <strong>
                {formatPrice(shippingQuote.amountToFreeStandardUsd)}
              </strong>{" "}
              more for <strong>Free Standard International Shipping</strong>
            </p>
          )}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DFD5C6]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items + Shipping Selector */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {hydratedCart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--muted)]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display text-lg font-medium text-[var(--foreground)]">
                Your craft bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[var(--muted)]">
                Explore handwoven textiles, pottery, and carved woodcraft shipped
                safely worldwide.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 rounded-full bg-[var(--foreground)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#352C27]"
              >
                Browse Handmade Collection
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {hydratedCart.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-3.5 rounded-2xl border border-[var(--border)] bg-white p-3"
                >
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    width={160}
                    height={160}
                    className="h-20 w-20 shrink-0 rounded-xl bg-[var(--surface)] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="text-sm font-semibold leading-snug text-[var(--foreground)] hover:text-[var(--accent)]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--muted)]">
                          {item.variant} · {item.product.weightGrams}g
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.productId, item.variant)
                        }
                        className="text-[var(--muted)] hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.variant,
                              item.quantity - 1
                            )
                          }
                          className="px-2 py-1 text-[var(--muted)] hover:text-[var(--foreground)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.variant,
                              item.quantity + 1
                            )
                          }
                          className="px-2 py-1 text-[var(--muted)] hover:text-[var(--foreground)]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[var(--foreground)]">
                        {formatPrice(item.lineTotalUsd)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Live International Shipping Estimator */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="mb-2.5 flex items-center gap-2">
                  <Plane className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
                    International Shipping Estimate
                  </h3>
                </div>

                <label className="mb-1 block text-xs text-[var(--muted)]">
                  Destination Country
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value, true)}
                  className="mb-3 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs font-medium text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {SHIPPING_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.zone})
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShippingMethod("standard")}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      shippingMethod === "standard"
                        ? "border-[var(--accent)] bg-white"
                        : "border-[var(--border)] bg-white/50 hover:bg-white"
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--foreground)]">
                      Standard Air
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                      {shippingQuote.country.standardDays}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShippingMethod("express")}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      shippingMethod === "express"
                        ? "border-[var(--accent)] bg-white"
                        : "border-[var(--border)] bg-white/50 hover:bg-white"
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--foreground)]">
                      DHL Express
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                      {shippingQuote.country.expressDays}
                    </div>
                  </button>
                </div>

                {hasFragileItems && (
                  <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-[var(--muted)]">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sage)]" />
                    <span>
                      Includes double-boxed honeycomb crating for fragile ceramics.
                    </span>
                  </p>
                )}

                <p className="mt-2 text-[11px] leading-relaxed text-[var(--muted)]">
                  {shippingQuote.country.customsNote}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {hydratedCart.length > 0 && (
          <div className="border-t border-[var(--border)] bg-white px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalUsd)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>
                  {shippingQuote.carrierName} ({shippingQuote.country.code})
                </span>
                <span className="font-medium text-[var(--foreground)]">
                  {shippingQuote.shippingUsd === 0
                    ? "FREE"
                    : formatPrice(shippingQuote.shippingUsd)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-semibold text-[var(--foreground)]">
                <span>Estimated Total</span>
                <span>{formatPrice(totalUsd)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Proceed to International Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
