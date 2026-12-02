"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Star, MapPin } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, formatPrice } = useStore();

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#1F1A17]/5">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/4.2] overflow-hidden bg-[var(--surface)]"
      >
        <Image
          src={product.image}
          alt={product.name}
          width={800}
          height={840}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-[#1F1A17]/85 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm">
            {product.badge}
          </span>
        )}
        <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[var(--foreground)] backdrop-blur-xs">
          <MapPin className="h-3 w-3 text-[var(--accent)]" />
          {product.originRegion}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span className="font-medium uppercase tracking-wider text-[10px]">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-[var(--foreground)]">
            <Star className="h-3.5 w-3.5 fill-[#D9822B] text-[#D9822B]" />
            {product.rating.toFixed(1)}
            <span className="text-[var(--muted)]">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 font-display text-lg font-semibold leading-snug text-[var(--foreground)] transition-colors group-hover:text-[var(--accent)]"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
          {product.subtitle}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[var(--foreground)]">
                {formatPrice(product.priceUsd)}
              </span>
              {product.compareAtUsd && (
                <span className="text-xs text-[var(--muted)] line-through">
                  {formatPrice(product.compareAtUsd)}
                </span>
              )}
            </div>
            <span className="block text-[11px] text-[var(--muted)]">
              {product.weightGrams}g · {product.craftHours}h handcraft
            </span>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id, product.variants[0], 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
