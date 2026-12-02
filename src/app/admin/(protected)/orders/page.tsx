"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  CheckCircle2,
  Package,
  Clock,
  X,
} from "lucide-react";
import type { OrderRecord, OrderStatus } from "@/lib/orders";
import { formatMoney } from "@/lib/currency";

const STATUS_OPTIONS: OrderStatus[] = [
  "Awaiting Stripe Payment",
  "Paid — Preparing Export Parcel",
  "Confirmed — Preparing Export Parcel",
  "Packed & Customs Cleared",
  "In Air Transit",
  "Delivered",
];

const STATUS_COLOR: Record<string, string> = {
  "Awaiting Stripe Payment": "bg-yellow-900/40 text-yellow-300",
  "Paid — Preparing Export Parcel": "bg-blue-900/40 text-blue-300",
  "Confirmed — Preparing Export Parcel": "bg-blue-900/40 text-blue-300",
  "Packed & Customs Cleared": "bg-purple-900/40 text-purple-300",
  "In Air Transit": "bg-orange-900/40 text-orange-300",
  "Delivered": "bg-green-900/40 text-green-300",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_COLOR[status] ?? "bg-gray-800 text-gray-300"}`}>
      {status}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState("");

  async function fetchOrders() {
    setLoading(true);
    const res = await fetch("/api/admin/orders");
    const data = await res.json() as { orders?: OrderRecord[] };
    setOrders(data.orders ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/orders")
      .then((res) => res.json() as Promise<{ orders?: OrderRecord[] }>)
      .then((data) => {
        if (!active) return;
        setOrders(data.orders ?? []);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = orders.filter((o) =>
    !search ||
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.fullName.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.email.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.countryName.toLowerCase().includes(search.toLowerCase())
  );

  async function updateStatus(orderNumber: string, status: OrderStatus) {
    setUpdating(true);
    setUpdateMsg("");
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, patch: { status } }),
    });
    const data = await res.json() as { order?: OrderRecord; error?: string };
    if (data.order) {
      setOrders((prev) => prev.map((o) => o.orderNumber === orderNumber ? data.order! : o));
      if (selected?.orderNumber === orderNumber) setSelected(data.order);
      setUpdateMsg("Status updated ✓");
    } else {
      setUpdateMsg(data.error ?? "Update failed");
    }
    setUpdating(false);
    setTimeout(() => setUpdateMsg(""), 2500);
  }

  async function updateTracking(orderNumber: string, trackingNumber: string) {
    setUpdating(true);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, patch: { trackingNumber } }),
    });
    const data = await res.json() as { order?: OrderRecord; error?: string };
    if (data.order) {
      setOrders((prev) => prev.map((o) => o.orderNumber === orderNumber ? data.order! : o));
      if (selected?.orderNumber === orderNumber) setSelected(data.order);
    }
    setUpdating(false);
  }

  // Summary stats
  const totalRevenue = orders.reduce((s, o) => o.paymentStatus === "paid" ? s + o.totalUsd : s, 0);
  const paidCount = orders.filter((o) => o.paymentStatus === "paid").length;
  const pendingCount = orders.filter((o) => o.paymentStatus === "pending").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders</h1>
          <p className="mt-0.5 text-sm text-[#9B8F83]">{orders.length} total · {paidCount} paid · {pendingCount} pending payment</p>
        </div>
        <div className="flex items-center gap-3">
          {updateMsg && <span className="text-xs font-semibold text-green-400">{updateMsg}</span>}
          <button onClick={fetchOrders} className="inline-flex items-center gap-1.5 rounded-full border border-[#3A312B] bg-[#2A2320] px-4 py-2 text-xs font-semibold text-[#C2B7A9] hover:bg-[#3A312B]">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Revenue (Paid)", value: `$${totalRevenue.toFixed(2)} USD`, icon: CheckCircle2, color: "text-green-400" },
          { label: "Paid Orders", value: paidCount.toString(), icon: Package, color: "text-blue-400" },
          { label: "Awaiting Payment", value: pendingCount.toString(), icon: Clock, color: "text-yellow-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-[#2A2320] bg-[#1F1A17] p-5">
            <div className={`mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${color}`}>
              <Icon className="h-3.5 w-3.5" /> {label}
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
          </div>
        ))}
      </div>

      {/* Search & Table */}
      <div className="rounded-2xl border border-[#2A2320] bg-[#1F1A17] overflow-hidden">
        <div className="border-b border-[#2A2320] p-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5F57]" />
            <input
              type="text"
              placeholder="Search orders, customers, countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#2A2320] bg-[#141210] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#9B8F83]">Loading orders…</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#9B8F83]">
            {orders.length === 0 ? "No orders yet. Place a test order on the storefront." : "No orders match your search."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2A2320] text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B5F57]">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1612]">
                {filtered.map((order) => (
                  <tr key={order.orderNumber} className="hover:bg-[#2A2320] transition-colors cursor-pointer" onClick={() => setSelected(order)}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-white">{order.orderNumber}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-white">{order.customer.fullName}</div>
                      <div className="text-xs text-[#9B8F83]">{order.customer.email}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#C2B7A9]">{order.customer.countryName}</td>
                    <td className="px-4 py-3 font-semibold text-white">{formatMoney(order.totalUsd, order.currency)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        order.paymentStatus === "paid" ? "bg-green-900/40 text-green-300" :
                        order.paymentStatus === "demo" ? "bg-gray-800 text-gray-400" :
                        "bg-yellow-900/40 text-yellow-300"
                      }`}>{order.paymentStatus}</span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.orderNumber, e.target.value as OrderStatus)}
                        disabled={updating}
                        className="rounded-lg border border-[#2A2320] bg-[#141210] px-2 py-1 text-xs text-white focus:outline-none focus:border-[var(--accent)]"
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Panel */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto bg-[#1F1A17] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A2320] bg-[#1F1A17] px-5 py-4">
              <div>
                <h2 className="font-mono text-lg font-bold text-white">{selected.orderNumber}</h2>
                <StatusBadge status={selected.status} />
              </div>
              <button onClick={() => setSelected(null)} className="text-[#9B8F83] hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-5 p-5">
              {/* Customer */}
              <div className="rounded-2xl border border-[#2A2320] bg-[#141210] p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6B5F57]">Customer & Delivery</h3>
                <div className="space-y-1 text-sm text-[#C2B7A9]">
                  <p className="font-semibold text-white">{selected.customer.fullName}</p>
                  <p>{selected.customer.email}</p>
                  <p>{selected.customer.phone}</p>
                  <p className="pt-1">{selected.customer.addressLine1}</p>
                  {selected.customer.addressLine2 && <p>{selected.customer.addressLine2}</p>}
                  <p>{selected.customer.city}, {selected.customer.stateOrProvince} {selected.customer.postalCode}</p>
                  <p className="font-medium text-white">{selected.customer.countryName}</p>
                  {selected.customer.giftNote && (
                    <p className="mt-1 italic text-[#9B8F83]">Gift note: &ldquo;{selected.customer.giftNote}&rdquo;</p>
                  )}
                </div>
              </div>

              {/* Shipping */}
              <div className="rounded-2xl border border-[#2A2320] bg-[#141210] p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6B5F57]">Shipping & Customs</h3>
                <div className="space-y-1 text-sm text-[#C2B7A9]">
                  <p><span className="text-white">Carrier:</span> {selected.carrierName}</p>
                  <p><span className="text-white">ETA:</span> {selected.estimatedDays}</p>
                  <p><span className="text-white">Weight:</span> {selected.totalWeightKg} kg</p>
                  <p><span className="text-white">Customs ID:</span> <span className="font-mono">{selected.customsDeclarationId}</span></p>
                  {selected.stripeSessionId && (
                    <p className="break-all"><span className="text-white">Stripe Session:</span> <span className="font-mono text-xs">{selected.stripeSessionId}</span></p>
                  )}
                  {selected.stripePaymentIntentId && (
                    <p className="break-all"><span className="text-white">Payment Intent:</span> <span className="font-mono text-xs">{selected.stripePaymentIntentId}</span></p>
                  )}
                </div>
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Tracking Number</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      defaultValue={selected.trackingNumber ?? ""}
                      placeholder="e.g. JD014600003985028590"
                      className="flex-1 rounded-xl border border-[#2A2320] bg-[#1F1A17] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                      onBlur={(e) => {
                        if (e.target.value !== (selected.trackingNumber ?? "")) {
                          updateTracking(selected.orderNumber, e.target.value);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="rounded-2xl border border-[#2A2320] bg-[#141210] p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6B5F57]">Items & HS Codes</h3>
                <div className="space-y-3">
                  {selected.items.map((item) => (
                    <div key={`${item.productId}-${item.variant}`} className="flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} className="h-12 w-12 rounded-lg bg-[#2A2320] object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white leading-snug">{item.name}</p>
                        <p className="text-xs text-[#9B8F83]">{item.variant} · Qty {item.quantity}</p>
                        <p className="text-xs text-[#6B5F57]">HS <span className="font-mono">{item.hsCode}</span> · {item.weightGrams * item.quantity}g</p>
                      </div>
                      <span className="text-sm font-semibold text-white">${(item.unitPriceUsd * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="rounded-2xl border border-[#2A2320] bg-[#141210] p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#9B8F83]"><span>Subtotal</span><span>${selected.subtotalUsd.toFixed(2)}</span></div>
                <div className="flex justify-between text-[#9B8F83]"><span>Shipping</span><span>{selected.shippingUsd === 0 ? "FREE" : `$${selected.shippingUsd.toFixed(2)}`}</span></div>
                <div className="flex justify-between border-t border-[#2A2320] pt-2 text-base font-bold text-white">
                  <span>Total</span>
                  <span>{formatMoney(selected.totalUsd, selected.currency)}</span>
                </div>
              </div>

              {/* Status Update */}
              <div className="rounded-2xl border border-[#2A2320] bg-[#141210] p-4">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#6B5F57]">Update Status</label>
                <select
                  value={selected.status}
                  onChange={(e) => updateStatus(selected.orderNumber, e.target.value as OrderStatus)}
                  disabled={updating}
                  className="w-full rounded-xl border border-[#2A2320] bg-[#1F1A17] px-3 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                >
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {updateMsg && <p className="mt-2 text-xs font-semibold text-green-400">{updateMsg}</p>}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
