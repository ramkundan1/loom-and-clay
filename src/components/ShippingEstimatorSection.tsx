"use client";

import React, { useState } from "react";
import { Plane, ShieldCheck, Scale, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  SHIPPING_COUNTRIES,
  calculateShippingQuote,
  FREE_STANDARD_SHIPPING_USD,
  type ShippingMethodId,
} from "@/lib/shipping";

export function ShippingEstimatorSection() {
  const {
    countryCode,
    setCountryCode,
    currency,
    formatPrice,
    totalWeightGrams,
    subtotalUsd,
  } = useStore();

  const [sampleWeightKg, setSampleWeightKg] = useState<number>(1.2);
  const [includeFragile, setIncludeFragile] = useState<boolean>(true);
  const [method, setMethod] = useState<ShippingMethodId>("express");
  const [useBagWeight, setUseBagWeight] = useState<boolean>(false);

  const effectiveWeightGrams =
    useBagWeight && totalWeightGrams > 0
      ? totalWeightGrams
      : Math.round(sampleWeightKg * 1000);

  const effectiveSubtotalUsd = useBagWeight && subtotalUsd > 0 ? subtotalUsd : 120;

  const quote = calculateShippingQuote({
    subtotalUsd: effectiveSubtotalUsd,
    totalWeightGrams: effectiveWeightGrams,
    hasFragileItems: includeFragile,
    countryCode,
    method,
  });

  return (
    <section
      id="shipping-estimator"
      className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Plane className="h-3.5 w-3.5" />
              Export Logistics Calculator
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Transparent Air Shipping to Australia &amp; 120+ Countries
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
              Every handmade order ships directly from our artisan workshops
              with full HS tariff classification, moisture-barrier wrapping,
              and heat-treated wood compliance for Australian and New Zealand
              biosecurity.
            </p>

            <div className="mt-6 space-y-3 text-sm text-[var(--foreground)]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sage)]" />
                <div>
                  <strong>Double-Boxed Ceramic Protection:</strong> Terracotta
                  and stoneware ship in custom corrugated honeycomb cradles.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <strong>Free Standard International Shipping:</strong>{" "}
                  Automatically unlocked on orders above{" "}
                  {formatPrice(FREE_STANDARD_SHIPPING_USD)}.
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Destination Country
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value, true)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm font-medium text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {SHIPPING_COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.flag} {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Shipping Speed
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMethod("standard")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        method === "standard"
                          ? "border-[var(--accent)] bg-[#FDF4F1] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                      }`}
                    >
                      Standard Air
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod("express")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        method === "express"
                          ? "border-[var(--accent)] bg-[#FDF4F1] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                      }`}
                    >
                      DHL Express
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <Scale className="h-3.5 w-3.5" />
                    Estimated Parcel Weight:{" "}
                    <span className="text-[var(--foreground)]">
                      {quote.totalWeightKg} kg
                    </span>
                  </label>
                  {totalWeightGrams > 0 && (
                    <button
                      type="button"
                      onClick={() => setUseBagWeight((v) => !v)}
                      className="text-xs font-semibold text-[var(--accent)] underline underline-offset-2"
                    >
                      {useBagWeight
                        ? "Using your bag weight (reset)"
                        : `Use current bag (${(totalWeightGrams / 1000).toFixed(2)} kg)`}
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={6.0}
                  step={0.2}
                  disabled={useBagWeight && totalWeightGrams > 0}
                  value={sampleWeightKg}
                  onChange={(e) => setSampleWeightKg(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[var(--accent)]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[var(--muted)]">
                  <span>0.4 kg (1 shawl)</span>
                  <span>2.0 kg (rug / vase)</span>
                  <span>6.0 kg (bulk home order)</span>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-[var(--foreground)]">
                <input
                  type="checkbox"
                  checked={includeFragile}
                  onChange={(e) => setIncludeFragile(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent)]"
                />
                <span>
                  Include fragile pottery/ceramic honeycomb crating (+
                  {formatPrice(6)})
                </span>
              </label>

              {/* Result Box */}
              <div className="mt-6 rounded-2xl bg-[#1F1A17] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#C2B7A9]">
                      {quote.country.flag} {quote.country.name} ·{" "}
                      {quote.carrierName}
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      Estimated Delivery: {quote.estimatedDays}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#C2B7A9]">
                      Rate in {currency}
                    </div>
                    <div className="font-display text-3xl font-semibold text-[#E39A7E]">
                      {quote.shippingUsd === 0
                        ? "FREE"
                        : formatPrice(quote.shippingUsd)}
                    </div>
                  </div>
                </div>
                <p className="mt-3 border-t border-[#362E29] pt-3 text-xs leading-relaxed text-[#C2B7A9]">
                  <strong className="text-white">Customs Note:</strong>{" "}
                  {quote.country.customsNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
