"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, Save, ChevronDown, ChevronUp } from "lucide-react";
import type { ShippingConfigData } from "@/lib/shippingStore";
import type { ShippingCountry } from "@/lib/shipping";

export default function AdminShippingPage() {
  const [config, setConfig] = useState<ShippingConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [freeThreshold, setFreeThreshold] = useState("");
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [globalMsg, setGlobalMsg] = useState("");
  const [expandedCountry, setExpandedCountry] = useState<string | null>(null);
  const [countryEdits, setCountryEdits] = useState<Record<string, Partial<ShippingCountry>>>({});
  const [savingCountry, setSavingCountry] = useState<string | null>(null);
  const [countryMsg, setCountryMsg] = useState<Record<string, string>>({});

  async function fetchConfig() {
    setLoading(true);
    const res = await fetch("/api/admin/shipping");
    const data = await res.json() as { config?: ShippingConfigData };
    if (data.config) {
      setConfig(data.config);
      setFreeThreshold(String(data.config.freeStandardShippingUsd));
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/shipping")
      .then((res) => res.json() as Promise<{ config?: ShippingConfigData }>)
      .then((data) => {
        if (!active) return;
        if (data.config) {
          setConfig(data.config);
          setFreeThreshold(String(data.config.freeStandardShippingUsd));
        }
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function saveGlobal() {
    setSavingGlobal(true);
    setGlobalMsg("");
    const res = await fetch("/api/admin/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ freeStandardShippingUsd: parseFloat(freeThreshold) }),
    });
    const data = await res.json() as { config?: ShippingConfigData; error?: string };
    if (data.config) {
      setConfig(data.config);
      setGlobalMsg("Saved ✓");
    } else {
      setGlobalMsg(data.error ?? "Save failed");
    }
    setSavingGlobal(false);
    setTimeout(() => setGlobalMsg(""), 2500);
  }

  function editCountry(code: string, field: keyof ShippingCountry, value: string | number) {
    setCountryEdits((prev) => ({
      ...prev,
      [code]: { ...prev[code], [field]: typeof value === "string" ? value : Number(value) },
    }));
  }

  async function saveCountry(code: string) {
    setSavingCountry(code);
    const res = await fetch("/api/admin/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryCode: code, countryPatch: countryEdits[code] ?? {} }),
    });
    const data = await res.json() as { config?: ShippingConfigData; error?: string };
    if (data.config) {
      setConfig(data.config);
      setCountryMsg((prev) => ({ ...prev, [code]: "Saved ✓" }));
      setTimeout(() => setCountryMsg((prev) => ({ ...prev, [code]: "" })), 2500);
    } else {
      setCountryMsg((prev) => ({ ...prev, [code]: data.error ?? "Failed" }));
    }
    setSavingCountry(null);
  }

  if (loading) {
    return <div className="p-8 text-center text-sm text-[#9B8F83]">Loading shipping config…</div>;
  }

  if (!config) {
    return <div className="p-8 text-center text-sm text-red-400">Failed to load shipping config.</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Shipping & Rates</h1>
          <p className="mt-0.5 text-sm text-[#9B8F83]">Manage international shipping rates for {config.countries.length} destinations</p>
        </div>
        <button onClick={fetchConfig} className="inline-flex items-center gap-1.5 rounded-full border border-[#3A312B] bg-[#2A2320] px-4 py-2 text-xs font-semibold text-[#C2B7A9] hover:bg-[#3A312B]">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Global Settings */}
      <div className="mb-6 rounded-2xl border border-[#2A2320] bg-[#1F1A17] p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#9B8F83]">Global Settings</h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="max-w-xs flex-1">
            <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Free Standard Shipping Threshold (USD)</label>
            <div className="flex items-center gap-1.5">
              <span className="text-[#9B8F83]">$</span>
              <input
                type="number"
                value={freeThreshold}
                onChange={(e) => setFreeThreshold(e.target.value)}
                className="flex-1 rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#6B5F57]">Currently ~A${(parseFloat(freeThreshold || "0") * 1.54).toFixed(2)} AUD</p>
          </div>
          <div className="flex items-center gap-3">
            {globalMsg && <span className="text-xs font-semibold text-green-400">{globalMsg}</span>}
            <button onClick={saveGlobal} disabled={savingGlobal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60">
              <Save className="h-4 w-4" />
              {savingGlobal ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Country Rates */}
      <div className="space-y-3">
        {config.countries.map((country) => {
          const edits = countryEdits[country.code] ?? {};
          const isOpen = expandedCountry === country.code;

          const val = (field: keyof ShippingCountry) =>
            (field in edits ? edits[field] : country[field]) as string | number;

          return (
            <div key={country.code} className="rounded-2xl border border-[#2A2320] bg-[#1F1A17] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedCountry(isOpen ? null : country.code)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-[#2A2320]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{country.flag}</span>
                  <div>
                    <span className="text-sm font-semibold text-white">{country.name}</span>
                    <span className="ml-2 rounded-full bg-[#2A2320] px-2 py-0.5 text-[11px] text-[#9B8F83]">{country.zone}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#9B8F83]">
                  <span>Std: ${country.baseStandardUsd} base</span>
                  <span>DHL: ${country.baseExpressUsd} base</span>
                  {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[#2A2320] p-4">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      { label: "Standard Base (USD)", field: "baseStandardUsd" as const, type: "number" },
                      { label: "Standard /kg (USD)", field: "perKgStandardUsd" as const, type: "number" },
                      { label: "Standard Days", field: "standardDays" as const, type: "text" },
                      { label: "Express Base (USD)", field: "baseExpressUsd" as const, type: "number" },
                      { label: "Express /kg (USD)", field: "perKgExpressUsd" as const, type: "number" },
                      { label: "Express Days", field: "expressDays" as const, type: "text" },
                    ].map(({ label, field, type }) => (
                      <div key={field}>
                        <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">{label}</label>
                        <input
                          type={type}
                          value={val(field) as string}
                          onChange={(e) => editCountry(country.code, field, type === "number" ? parseFloat(e.target.value) : e.target.value)}
                          className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Customs Note</label>
                    <textarea
                      value={val("customsNote") as string}
                      onChange={(e) => editCountry(country.code, "customsNote", e.target.value)}
                      rows={2}
                      className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    {countryMsg[country.code] && (
                      <span className="text-xs font-semibold text-green-400">{countryMsg[country.code]}</span>
                    )}
                    <button
                      onClick={() => saveCountry(country.code)}
                      disabled={savingCountry === country.code}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingCountry === country.code ? "Saving…" : "Save Country Rates"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
