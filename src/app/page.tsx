"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Search,
  Globe,
  ShieldCheck,
  Award,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, filterProducts } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { ShippingEstimatorSection } from "@/components/ShippingEstimatorSection";

export default function HomePage() {
  const { shippingQuote, currency, setCountryCode } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");

  const visibleProducts = useMemo(
    () =>
      filterProducts({
        category: selectedCategory,
        query: searchQuery,
        sort: sortBy,
      }),
    [selectedCategory, searchQuery, sortBy]
  );

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--background)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)]">
              <span>{shippingQuote.country.flag}</span>
              <span>
                Delivering to <strong>{shippingQuote.country.name}</strong> in{" "}
                {shippingQuote.country.expressDays}
              </span>
              <span className="text-[var(--muted)]">•</span>
              <span className="font-semibold text-[var(--accent)]">
                Prices in {currency}
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-6xl">
              Handmade Local Crafts, Carried Across Oceans.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Shop heirloom handwoven pashmina throws, felted merino wool rugs,
              wheel-thrown terracotta pottery, and hand-carved walnut woodcraft—packed
              and cleared for Australia, New Zealand, North America, Europe &amp;
              beyond.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#collection"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Explore Handmade Crafts
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#shipping-estimator"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-6 py-3.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface)]"
              >
                Estimate Shipping
              </a>
            </div>

            {/* Quick Country Switch Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="font-medium">Popular export lanes:</span>
              {[
                { code: "AU", label: "🇦🇺 Australia" },
                { code: "US", label: "🇺🇸 USA" },
                { code: "GB", label: "🇬🇧 UK" },
                { code: "DE", label: "🇪🇺 Europe" },
                { code: "JP", label: "🇯🇵 Japan" },
              ].map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() => setCountryCode(preset.code, true)}
                  className={`rounded-full border px-3 py-1 transition-colors ${
                    shippingQuote.country.code === preset.code
                      ? "border-[var(--accent)] bg-[#FDF4F1] font-semibold text-[var(--accent)]"
                      : "border-[var(--border)] bg-white hover:bg-[var(--surface)]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-xl">
              <Image
                src="/images/hero-craft.jpg"
                alt="Handwoven cashmere shawl, terracotta clay pitcher, and carved walnut bowl on an artisan table"
                width={1200}
                height={900}
                priority
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1F1A17]/85 p-4 text-white backdrop-blur-md">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#E39A7E]">
                    Direct From Artisan Workshops
                  </span>
                  <p className="mt-0.5 text-sm font-medium">
                    100% Handmade · Small-Batch Guild Provenance
                  </p>
                </div>
                <Link
                  href="/products/himalayan-pashmina-throw"
                  className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1F1A17] hover:bg-[#F4EFE6]"
                >
                  View Featured
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Export Trust Pillars */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Global Air Courier
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Tracked door-to-door to Australia, US, UK, EU &amp; 120+ nations.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sage)]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                AU / NZ Biosecurity Safe
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Timber goods kiln heat-treated with official export paperwork.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Breakage-Free Guarantee
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Double-boxed honeycomb protection on all pottery &amp; clay.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sage)]" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Signed Maker Provenance
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Every parcel includes a craft card signed by the artisan guild.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Collection */}
      <section id="collection" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Curated Local Craft Catalog
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Textiles, Pottery &amp; Carved Woodcraft
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wool, pottery, walnut..."
                className="w-full rounded-full border border-[var(--border)] bg-white py-2 pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none sm:w-64"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-7 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[var(--foreground)] text-white"
                    : "border border-[var(--border)] bg-white text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
            <p className="font-display text-xl font-medium text-[var(--foreground)]">
              No crafts matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-5 rounded-full bg-[var(--foreground)] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Artisan Stories */}
      <section
        id="artisans"
        className="border-t border-[var(--border)] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--sage)]">
              <Sparkles className="h-3.5 w-3.5" />
              Craft Provenance
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Three Guilds Behind Every Export Parcel
            </h2>
            <p className="mt-3 text-base text-[var(--muted)]">
              International buyers don&apos;t just buy decor—they preserve living
              craftsmanship. 72% of every product sale goes directly to the
              maker cooperative.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                guild: "Patan Pit-Loom Weavers",
                craft: "Textiles & Handloom",
                story:
                  "Each cashmere-wool throw takes 28 hours on foot-pedaled wooden pit looms using rainwater-washed yarns and madder root dye.",
                location: "Lalitpur & Palpa",
              },
              {
                guild: "Bhaktapur Women's Felt Co-op",
                craft: "Merino Wool & Felt",
                story:
                  "14 women artisans hand-roll pure New Zealand & Himalayan wool with olive soap and warm mountain water—zero synthetic glues.",
                location: "Bhaktapur Valley",
              },
              {
                guild: "Thimi Clay & Timber Studios",
                craft: "Pottery & Woodcraft",
                story:
                  "Wheel-thrown valley terracotta and chisel-carved fallen walnut, kiln-cured and inspected to meet strict Australian timber import rules.",
                location: "Thimi Pottery Square",
              },
            ].map((item) => (
              <div
                key={item.guild}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--background)] p-7"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {item.craft}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[var(--foreground)]">
                    {item.guild}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {item.story}
                  </p>
                </div>
                <div className="mt-6 border-t border-[var(--border)] pt-4 text-xs font-medium text-[var(--foreground)]">
                  Origin: {item.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping & Customs Estimator */}
      <ShippingEstimatorSection />
    </div>
  );
}
