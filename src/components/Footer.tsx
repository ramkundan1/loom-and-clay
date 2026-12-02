"use client";

import React from "react";
import Link from "next/link";
import { Globe, ShieldCheck, Package } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[#1F1A17] text-[#E6DDD0]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-white">
                L&amp;C
              </div>
              <div>
                <span className="font-display text-xl font-semibold text-white">
                  Loom &amp; Clay
                </span>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#B5A99B]">
                  Artisan Export Collective
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C2B7A9]">
              Connecting independent handloom weavers, studio potters, and
              woodcarvers directly with homes in Australia, New Zealand, North
              America, Europe, and across 120+ countries.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs text-[#C2B7A9]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A312B] px-3 py-1.5">
                <Globe className="h-3.5 w-3.5 text-[#E39A7E]" />
                AU / NZ Biosecurity Compliant
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A312B] px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8AB192]" />
                Insured Ceramic Packaging
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Export Destinations
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C2B7A9]">
              <li>🇦🇺 Australia (Sydney, Melbourne, Brisbane)</li>
              <li>🇳🇿 New Zealand (Auckland, Wellington)</li>
              <li>🇺🇸 United States &amp; Canada</li>
              <li>🇬🇧 United Kingdom &amp; EU</li>
              <li>🇯🇵 Japan &amp; Singapore</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Storefront Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C2B7A9]">
              <li>
                <Link href="/#collection" className="hover:text-white">
                  All Handmade Crafts
                </Link>
              </li>
              <li>
                <Link href="/#shipping-estimator" className="hover:text-white">
                  Shipping Rate Calculator
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white">
                  International Checkout
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Package className="h-3.5 w-3.5" />
                  Order &amp; Customs Lookup
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#342C27] pt-6 text-xs text-[#9B8F83] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Loom &amp; Clay Artisan Collective.
            Every piece includes an export HS tariff code &amp; artisan origin card.
          </p>
          <p>Direct Fair-Trade Export · Kathmandu &amp; Patan Workshops</p>
        </div>
      </div>
    </footer>
  );
}
