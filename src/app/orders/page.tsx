"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, PackageCheck, ArrowRight, Globe } from "lucide-react";
import type { OrderRecord } from "@/lib/orders";
import { formatMoney } from "@/lib/currency";

export default function OrdersIndexPage() {
  const router = useRouter();
  const [orderQuery, setOrderQuery] = useState("");
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data: { orders?: OrderRecord[] }) => {
        if (Array.isArray(data.orders)) {
          setRecentOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!orderQuery.trim()) return;
    router.push(`/orders/${encodeURIComponent(orderQuery.trim().toUpperCase())}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <PackageCheck className="h-3.5 w-3.5" />
          Global Parcel Tracking
        </span>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
          Track Order &amp; Export Customs Manifest
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Enter your Loom &amp; Clay order number (e.g.{" "}
          <span className="font-mono font-medium">LC-2026-4821</span>) to view
          shipping status and HS tariff documentation.
        </p>

        <form
          onSubmit={handleLookup}
          className="mx-auto mt-6 flex max-w-md gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="Enter order number..."
              className="w-full rounded-full border border-[var(--border)] bg-white py-3 pl-10 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-white hover:bg-[#352C27]"
          >
            Look Up
          </button>
        </form>
      </div>

      {/* Recent Local Orders */}
      <div className="mt-14">
        <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">
          Recent Orders Placed in This Store
        </h2>
        {loading ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Loading orders...</p>
        ) : recentOrders.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <Globe className="mx-auto h-7 w-7 text-[var(--muted)]" />
            <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
              No orders placed yet.
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Complete a test checkout to inspect a live order &amp; customs
              manifest.
            </p>
            <Link
              href="/#collection"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white"
            >
              Shop Handmade Crafts
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recentOrders.map((order) => (
              <Link
                key={order.orderNumber}
                href={`/orders/${order.orderNumber}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white p-5 transition-colors hover:border-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[var(--foreground)]">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full bg-[#EFF5F0] px-2.5 py-0.5 text-[11px] font-medium text-[var(--sage)]">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    To {order.customer.fullName} · {order.customer.city},{" "}
                    {order.customer.countryName} · {order.items.length} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[var(--foreground)]">
                    {formatMoney(order.totalUsd, order.currency)}
                  </div>
                  <div className="text-xs text-[var(--accent)]">
                    View Receipt →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
