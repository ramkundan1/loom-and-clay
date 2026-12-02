"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Plane,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  CreditCard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SHIPPING_COUNTRIES } from "@/lib/shipping";

declare global {
  interface Window {
    Stripe?: (key: string) => { redirectToCheckout: (opts: { sessionId: string }) => Promise<{ error?: { message?: string } }> };
  }
}

export default function CheckoutPage() {
  const {
    hydratedCart,
    subtotalUsd,
    totalUsd,
    shippingQuote,
    countryCode,
    setCountryCode,
    shippingMethod,
    setShippingMethod,
    currency,
    formatPrice,
  } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateOrProvince, setStateOrProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (hydratedCart.length === 0) {
      setErrorMsg("Your bag is empty.");
      return;
    }
    if (!fullName.trim() || !email.trim() || !countryCode) {
      setErrorMsg("Please fill in your name, email, and country.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: hydratedCart.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
          customer: {
            fullName, email, phone,
            addressLine1, addressLine2,
            city, stateOrProvince, postalCode,
            countryCode, giftNote,
          },
          shippingMethod,
          currency,
        }),
      });

      const data = await res.json() as { sessionId?: string; orderNumber?: string; error?: string };

      if (!res.ok || !data.sessionId) {
        setErrorMsg(data.error || "Could not create Stripe session. Check your keys.");
        setSubmitting(false);
        return;
      }

      // Redirect to Stripe-hosted checkout
      if (!publishableKey || publishableKey.includes("REPLACE")) {
        // Fallback: show session ID info (keys not configured yet)
        setErrorMsg(
          `Stripe session created (${data.sessionId}) but NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set in .env.local. Add your key to enable redirect.`
        );
        setSubmitting(false);
        return;
      }

      // Load Stripe.js dynamically and redirect
      if (!window.Stripe) {
        const script = document.createElement("script");
        script.src = "https://js.stripe.com/v3/";
        document.head.appendChild(script);
        await new Promise<void>((resolve) => { script.onload = () => resolve(); });
      }

      const stripeJs = window.Stripe!(publishableKey);
      const { error } = await stripeJs.redirectToCheckout({ sessionId: data.sessionId });
      if (error?.message) {
        setErrorMsg(error.message);
        setSubmitting(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      setErrorMsg(msg);
      setSubmitting(false);
    }
  }

  if (hydratedCart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--muted)]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[var(--foreground)]">Your export bag is empty</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Add handmade crafts before checking out.</p>
        <Link
          href="/#collection"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          Browse Handmade Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" />
        Continue Shopping
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            International Checkout
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Secure payment via Stripe · Export customs paperwork included
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)]">
          <Lock className="h-3.5 w-3.5 text-[var(--sage)]" />
          Stripe-encrypted payment
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left: Address & Shipping */}
        <div className="space-y-8 lg:col-span-7">
          <section className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">1. Recipient & Delivery Address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Full Name *</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Olivia Bennett"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Email *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="olivia@example.com.au"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Phone (DHL Required)</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+61 412 345 678"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Destination Country *</label>
                <select value={countryCode} onChange={(e) => setCountryCode(e.target.value, true)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm font-medium focus:border-[var(--accent)] focus:outline-none">
                  {SHIPPING_COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>{country.flag} {country.name} ({country.zone})</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Street Address *</label>
                <input type="text" required value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="42 Fitzroy Street"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Unit / Suite (Optional)</label>
                <input type="text" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Unit 4B"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">City / Suburb *</label>
                <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Melbourne"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">State / Province *</label>
                <input type="text" required value={stateOrProvince} onChange={(e) => setStateOrProvince(e.target.value)} placeholder="VIC"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Postal Code *</label>
                <input type="text" required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="3065"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Gift Note (Optional)</label>
                <input type="text" value={giftNote} onChange={(e) => setGiftNote(e.target.value)} placeholder="Happy housewarming!"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none" />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">2. Shipping Speed</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">{shippingQuote.country.customsNote}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(["standard", "express"] as const).map((m) => {
                const active = shippingMethod === m;
                const days = m === "standard" ? shippingQuote.country.standardDays : shippingQuote.country.expressDays;
                return (
                  <button key={m} type="button" onClick={() => setShippingMethod(m)}
                    className={`flex flex-col rounded-2xl border p-4 text-left transition-colors ${active ? "border-[var(--accent)] bg-[#FDF4F1]" : "border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface)]"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--foreground)]">
                        {m === "standard" ? "Tracked Standard Air" : "DHL Express Priority"}
                      </span>
                      <Plane className="h-4 w-4 text-[var(--muted)]" />
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">{days}</p>
                    <span className="mt-3 text-sm font-bold text-[var(--foreground)]">
                      {active
                        ? (shippingQuote.shippingUsd === 0 ? "FREE" : formatPrice(shippingQuote.shippingUsd))
                        : "Select to see rate"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">3. Payment via Stripe</h2>
            </div>
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
              Clicking &quot;Proceed to Secure Payment&quot; will redirect you to Stripe&apos;s encrypted checkout page. We accept all major international cards (Visa, Mastercard, Amex) and Apple/Google Pay.
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-7">
            <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">Order Summary</h2>
            <div className="mt-5 space-y-3.5">
              {hydratedCart.map((item) => (
                <div key={`${item.productId}-${item.variant}`} className="flex items-center gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.product.image} alt={item.product.name} className="h-14 w-14 shrink-0 rounded-xl bg-[var(--surface)] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--foreground)]">{item.product.name}</p>
                    <p className="text-xs text-[var(--muted)]">{item.variant} × {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-[var(--foreground)]">{formatPrice(item.lineTotalUsd)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-[var(--border)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalUsd)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>{shippingQuote.carrierName}</span>
                <span className="font-medium text-[var(--foreground)]">
                  {shippingQuote.shippingUsd === 0 ? "FREE" : formatPrice(shippingQuote.shippingUsd)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-3 text-lg font-bold text-[var(--foreground)]">
                <span>Total ({currency})</span>
                <span>{formatPrice(totalUsd)}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{errorMsg}</div>
            )}

            <button type="submit" disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? "Redirecting to Stripe..." : `Proceed to Secure Payment — ${formatPrice(totalUsd)}`}
            </button>

            <div className="mt-4 flex items-start gap-2 text-xs text-[var(--muted)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage)]" />
              <span>Payments processed securely by Stripe. We never see your card details.</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
