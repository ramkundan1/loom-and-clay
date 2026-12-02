"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Plane,
  ShieldCheck,
  Check,
  Minus,
  Plus,
  FileText,
} from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { calculateShippingQuote } from "@/lib/shipping";
import { ProductCard } from "@/components/ProductCard";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addToCart, formatPrice, countryCode, shippingMethod } = useStore();
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants[0]
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const itemQuote = calculateShippingQuote({
    subtotalUsd: product.priceUsd * quantity,
    totalWeightGrams: product.weightGrams * quantity,
    hasFragileItems: product.isFragile,
    countryCode,
    method: shippingMethod,
  });

  function handleAdd() {
    addToCart(product.id, selectedVariant, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/#collection"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Handmade Collection
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Product Image */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]">
            <Image
              src={product.image}
              alt={product.name}
              width={900}
              height={900}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Craft Time
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                {product.craftHours} Hours
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Parcel Weight
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                {product.weightGrams} g
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Export HS Code
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-[var(--foreground)]">
                {product.hsCode}
              </div>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[var(--surface)] px-3 py-1 font-semibold uppercase tracking-wider text-[var(--accent)]">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              {product.originRegion}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--foreground)]">
              <Star className="h-3.5 w-3.5 fill-[#D9822B] text-[#D9822B]" />
              {product.rating.toFixed(1)} ({product.reviewCount} international reviews)
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-2 text-base text-[var(--muted)]">{product.subtitle}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold text-[var(--foreground)]">
              {formatPrice(product.priceUsd)}
            </span>
            {product.compareAtUsd && (
              <span className="text-base text-[var(--muted)] line-through">
                {formatPrice(product.compareAtUsd)}
              </span>
            )}
            <span className="text-xs font-medium text-[var(--sage)]">
              In stock ({product.inStock} ready to ship)
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--foreground)]">
            {product.description}
          </p>

          {/* Variant Picker */}
          <div className="mt-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Finish / Variant
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const active = variant === selectedVariant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                        : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    {variant}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-white px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 rounded-full bg-[var(--accent)] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {justAdded ? (
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  Added to Export Bag
                </span>
              ) : (
                `Add to Export Bag — ${formatPrice(product.priceUsd * quantity)}`
              )}
            </button>
          </div>

          {/* Live International Shipping Box */}
          <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                <Plane className="h-4 w-4 text-[var(--accent)]" />
                Shipping to {itemQuote.country.flag} {itemQuote.country.name}
              </div>
              <span className="text-sm font-bold text-[var(--foreground)]">
                {itemQuote.shippingUsd === 0
                  ? "FREE"
                  : formatPrice(itemQuote.shippingUsd)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              {itemQuote.carrierName} · Est. {itemQuote.estimatedDays} ·{" "}
              {itemQuote.country.customsNote}
            </p>
          </div>

          {/* Artisan Provenance & Specs */}
          <div className="mt-7 space-y-4 border-t border-[var(--border)] pt-6 text-sm">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div>
                <span className="font-semibold text-[var(--foreground)]">
                  Crafted by {product.artisanName}
                </span>{" "}
                <span className="text-[var(--muted)]">
                  ({product.artisanRole})
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage)]" />
              <div>
                <span className="font-semibold text-[var(--foreground)]">
                  Materials:
                </span>{" "}
                <span className="text-[var(--muted)]">
                  {product.materials.join(" · ")}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
              <div>
                <span className="font-semibold text-[var(--foreground)]">
                  Dimensions &amp; Care:
                </span>{" "}
                <span className="text-[var(--muted)]">
                  {product.dimensions}. {product.careInstructions}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-20 border-t border-[var(--border)] pt-14">
        <h2 className="font-display text-2xl font-semibold text-[var(--foreground)]">
          Pair With Other Handmade Pieces
        </h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
