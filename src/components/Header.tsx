"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Globe,
  ShoppingBag,
  ChevronDown,
  Plane,
  PackageCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CURRENCY_LIST, type CurrencyCode } from "@/lib/currency";
import { FREE_STANDARD_SHIPPING_USD, SHIPPING_COUNTRIES } from "@/lib/shipping";

export function Header() {
  const {
    currency,
    setCurrency,
    countryCode,
    setCountryCode,
    cartCount,
    setIsCartOpen,
    shippingQuote,
    formatPrice,
  } = useStore();

  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setIsRegionOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md">
      {/* Global Export Announcement Strip */}
      <div className="bg-[#1F1A17] px-4 py-2 text-center text-xs tracking-wide text-[#F4EFE6]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Plane className="h-3.5 w-3.5 text-[#E39A7E]" />
            Shipping to{" "}
            <strong className="font-semibold text-white">
              {shippingQuote.country.flag} {shippingQuote.country.name}
            </strong>{" "}
            ({shippingQuote.country.expressDays} Express Air)
          </span>
          <span className="hidden text-[#8B7D72] sm:inline">•</span>
          <span>
            Free Standard Air Shipping on orders over{" "}
            <strong className="font-semibold text-[#E39A7E]">
              {formatPrice(FREE_STANDARD_SHIPPING_USD)}
            </strong>
          </span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-white transition-transform group-hover:scale-105">
            L&amp;C
          </div>
          <div>
            <span className="font-display block text-xl font-semibold tracking-tight text-[var(--foreground)]">
              Loom &amp; Clay
            </span>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
              Handmade Global Export
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--muted)] md:flex">
          <Link
            href="/#collection"
            className="transition-colors hover:text-[var(--foreground)]"
          >
            Shop Crafts
          </Link>
          <Link
            href="/#shipping-estimator"
            className="transition-colors hover:text-[var(--foreground)]"
          >
            Shipping &amp; Customs
          </Link>
          <Link
            href="/#artisans"
            className="transition-colors hover:text-[var(--foreground)]"
          >
            Our Artisans
          </Link>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--foreground)]"
          >
            <PackageCheck className="h-4 w-4" />
            Track Order
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Country & Currency Selector */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setIsRegionOpen((o) => !o)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[#C9BCAA]"
              aria-label="Select shipping country and currency"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{shippingQuote.country.flag}</span>
              <span className="hidden sm:inline">{shippingQuote.country.code}</span>
              <span className="text-[var(--muted)]">·</span>
              <span className="font-semibold">{currency}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--muted)]" />
            </button>

            {isRegionOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xl">
                <div className="mb-3">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Ship To Country
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value, true)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {SHIPPING_COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.flag} {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Display Currency
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CURRENCY_LIST.map((cur) => {
                      const active = cur.code === currency;
                      return (
                        <button
                          key={cur.code}
                          type="button"
                          onClick={() => {
                            setCurrency(cur.code as CurrencyCode);
                            setIsRegionOpen(false);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[#FDF4F1] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--surface)]"
                          }`}
                        >
                          <span>
                            {cur.flag} {cur.code}
                          </span>
                          <span className="text-[var(--muted)]">{cur.symbol}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Track Link */}
          <Link
            href="/orders"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] md:hidden"
            aria-label="Track Order"
          >
            <PackageCheck className="h-4 w-4" />
          </Link>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#352C27]"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
