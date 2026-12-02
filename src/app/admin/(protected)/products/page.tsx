"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Search,
  AlertTriangle,
} from "lucide-react";
import type { Product, ProductCategory } from "@/lib/catalog";

const CATEGORIES: ProductCategory[] = [
  "Textiles & Handloom",
  "Pottery & Ceramics",
  "Woodcraft & Decor",
];

type FormData = {
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceUsd: string;
  compareAtUsd: string;
  weightGrams: string;
  dimensions: string;
  isFragile: boolean;
  originRegion: string;
  artisanName: string;
  artisanRole: string;
  craftHours: string;
  hsCode: string;
  materials: string;
  careInstructions: string;
  description: string;
  variants: string;
  image: string;
  badge: string;
  inStock: string;
};

const EMPTY_FORM: FormData = {
  name: "", subtitle: "", category: "Textiles & Handloom",
  priceUsd: "", compareAtUsd: "", weightGrams: "", dimensions: "",
  isFragile: false, originRegion: "", artisanName: "", artisanRole: "",
  craftHours: "", hsCode: "", materials: "", careInstructions: "",
  description: "", variants: "", image: "/images/pashmina-throw.jpg",
  badge: "", inStock: "",
};

function productToForm(p: Product): FormData {
  return {
    name: p.name, subtitle: p.subtitle, category: p.category,
    priceUsd: String(p.priceUsd), compareAtUsd: p.compareAtUsd ? String(p.compareAtUsd) : "",
    weightGrams: String(p.weightGrams), dimensions: p.dimensions,
    isFragile: p.isFragile, originRegion: p.originRegion, artisanName: p.artisanName,
    artisanRole: p.artisanRole, craftHours: String(p.craftHours), hsCode: p.hsCode,
    materials: p.materials.join("\n"), careInstructions: p.careInstructions,
    description: p.description, variants: p.variants.join("\n"),
    image: p.image, badge: p.badge ?? "", inStock: String(p.inStock),
  };
}

function ProductInputField({
  label,
  field,
  form,
  onFieldChange,
  type = "text",
  placeholder = "",
  required = false,
}: {
  label: string;
  field: keyof FormData;
  form: FormData;
  onFieldChange: (field: keyof FormData, value: string | boolean) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">{label}{required ? " *" : ""}</label>
      <input
        type={type} required={required} placeholder={placeholder}
        value={form[field] as string}
        onChange={(e) => onFieldChange(field, e.target.value)}
        className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none"
      />
    </div>
  );
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function fetchProducts() {
    setLoading(true);
    const res = await fetch("/api/admin/products");
    const data = await res.json() as { products?: Product[] };
    setProducts(data.products ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products")
      .then((res) => res.json() as Promise<{ products?: Product[] }>)
      .then((data) => {
        if (!active) return;
        setProducts(data.products ?? []);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = products.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditing(null);
    setCreating(true);
    setError("");
  }

  function openEdit(p: Product) {
    setForm(productToForm(p));
    setEditing(p);
    setCreating(true);
    setError("");
  }

  function set(field: keyof FormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name, subtitle: form.subtitle, category: form.category,
      priceUsd: parseFloat(form.priceUsd),
      compareAtUsd: form.compareAtUsd ? parseFloat(form.compareAtUsd) : undefined,
      weightGrams: parseInt(form.weightGrams),
      dimensions: form.dimensions, isFragile: form.isFragile,
      originRegion: form.originRegion, artisanName: form.artisanName,
      artisanRole: form.artisanRole, craftHours: parseInt(form.craftHours || "8"),
      hsCode: form.hsCode,
      materials: form.materials.split("\n").map((s) => s.trim()).filter(Boolean),
      careInstructions: form.careInstructions, description: form.description,
      variants: form.variants.split("\n").map((s) => s.trim()).filter(Boolean),
      image: form.image || "/images/pashmina-throw.jpg",
      badge: form.badge || undefined,
      inStock: parseInt(form.inStock || "0"),
    };

    let res: Response;
    if (editing) {
      res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing.id, patch: payload }),
      });
    } else {
      res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    const data = await res.json() as { product?: Product; error?: string };
    if (!res.ok || !data.product) {
      setError(data.error ?? "Save failed");
      setSaving(false);
      return;
    }

    setProducts((prev) =>
      editing
        ? prev.map((p) => p.id === editing.id ? data.product! : p)
        : [data.product!, ...prev]
    );
    setCreating(false);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
    setConfirmDelete(null);
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="mt-0.5 text-sm text-[#9B8F83]">{products.length} catalog items</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchProducts} className="inline-flex items-center gap-1.5 rounded-full border border-[#3A312B] bg-[#2A2320] px-4 py-2 text-xs font-semibold text-[#C2B7A9] hover:bg-[#3A312B]">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]">
            <Plus className="h-3.5 w-3.5" /> Add Product
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5F57]" />
          <input
            type="text" placeholder="Search products..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#2A2320] bg-[#1F1A17] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#2A2320] bg-[#1F1A17] p-12 text-center text-sm text-[#9B8F83]">Loading products…</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="relative overflow-hidden rounded-2xl border border-[#2A2320] bg-[#1F1A17]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">{p.category}</span>
                    <p className="text-sm font-semibold text-white leading-snug mt-0.5">{p.name}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button onClick={() => openEdit(p)} className="rounded-lg border border-[#2A2320] bg-[#141210] p-1.5 text-[#9B8F83] hover:text-white">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setConfirmDelete(p.id)} className="rounded-lg border border-[#2A2320] bg-[#141210] p-1.5 text-[#9B8F83] hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-white">${p.priceUsd.toFixed(2)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.inStock > 0 ? "bg-green-900/40 text-green-300" : "bg-red-900/40 text-red-300"}`}>
                    {p.inStock} in stock
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Drawer */}
      {creating && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60" onClick={() => setCreating(false)} />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto bg-[#1F1A17] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A2320] bg-[#1F1A17] px-5 py-4">
              <h2 className="text-lg font-bold text-white">{editing ? "Edit Product" : "Add New Product"}</h2>
              <button onClick={() => setCreating(false)} className="text-[#9B8F83] hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="flex-1 space-y-4 p-5">
              <ProductInputField label="Product Name" field="name" form={form} onFieldChange={set} required placeholder="e.g. Handwoven Cashmere Throw" />
              <ProductInputField label="Subtitle" field="subtitle" form={form} onFieldChange={set} required placeholder="Short description" />

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Category *</label>
                <select value={form.category} onChange={(e) => set("category", e.target.value)}
                  className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProductInputField label="Price (USD)" field="priceUsd" form={form} onFieldChange={set} type="number" required placeholder="e.g. 118" />
                <ProductInputField label="Compare At (USD)" field="compareAtUsd" form={form} onFieldChange={set} type="number" placeholder="e.g. 145" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProductInputField label="Weight (grams)" field="weightGrams" form={form} onFieldChange={set} type="number" required placeholder="e.g. 420" />
                <ProductInputField label="In Stock" field="inStock" form={form} onFieldChange={set} type="number" required placeholder="e.g. 14" />
              </div>

              <ProductInputField label="Dimensions" field="dimensions" form={form} onFieldChange={set} placeholder="e.g. 200cm × 90cm" />

              <div className="flex items-center gap-3">
                <input type="checkbox" id="fragile" checked={form.isFragile} onChange={(e) => set("isFragile", e.target.checked)} className="h-4 w-4 rounded accent-[var(--accent)]" />
                <label htmlFor="fragile" className="text-sm text-[#C2B7A9]">Fragile — requires double-box ceramic crating</label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProductInputField label="Origin Region" field="originRegion" form={form} onFieldChange={set} placeholder="e.g. Patan Weaving Guild" />
                <ProductInputField label="HS Tariff Code" field="hsCode" form={form} onFieldChange={set} placeholder="e.g. 6214.20" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProductInputField label="Artisan Name" field="artisanName" form={form} onFieldChange={set} placeholder="e.g. Sita Maharjan" />
                <ProductInputField label="Artisan Role" field="artisanRole" form={form} onFieldChange={set} placeholder="e.g. Master Weaver" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ProductInputField label="Craft Hours" field="craftHours" form={form} onFieldChange={set} type="number" placeholder="e.g. 28" />
                <ProductInputField label="Badge (Optional)" field="badge" form={form} onFieldChange={set} placeholder="e.g. Bestseller in AU" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Materials (one per line) *</label>
                <textarea value={form.materials} onChange={(e) => set("materials", e.target.value)} rows={3} placeholder="70% Highland Pashmina&#10;Botanical Madder Dye"
                  className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Variants (one per line) *</label>
                <textarea value={form.variants} onChange={(e) => set("variants", e.target.value)} rows={3} placeholder="Terracotta & Oatmeal&#10;Indigo & Ecru"
                  className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Description *</label>
                <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={4} required
                  className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9B8F83]">Care Instructions</label>
                <textarea value={form.careInstructions} onChange={(e) => set("careInstructions", e.target.value)} rows={2}
                  className="w-full rounded-xl border border-[#2A2320] bg-[#141210] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none" />
              </div>

              <ProductInputField label="Image Path" field="image" form={form} onFieldChange={set} placeholder="/images/my-product.jpg" />

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-900/30 px-3 py-2 text-xs text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />{error}
                </div>
              )}

              <button type="submit" disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60">
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : (editing ? "Update Product" : "Create Product")}
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => setConfirmDelete(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-3xl border border-[#3A312B] bg-[#1F1A17] p-6 text-center">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-red-400" />
            <h3 className="text-lg font-bold text-white">Delete Product?</h3>
            <p className="mt-1 text-sm text-[#9B8F83]">This cannot be undone.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 rounded-full border border-[#3A312B] py-2.5 text-sm font-semibold text-[#C2B7A9]">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="flex-1 rounded-full bg-red-700 py-2.5 text-sm font-semibold text-white hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
