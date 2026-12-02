import { promises as fs } from "fs";
import path from "path";
import { PRODUCTS, type Product, type ProductCategory } from "./catalog";

const DATA_DIR = process.env.VERCEL
  ? "/tmp/loom-and-clay-data"
  : path.join(process.cwd(), "data");
const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");

let memoryCatalog: Product[] | null = null;

async function writeCatalog(products: Product[]): Promise<void> {
  memoryCatalog = products;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CATALOG_FILE, JSON.stringify(products, null, 2), "utf-8");
  } catch {
    // Graceful fallback in read-only environments
  }
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(CATALOG_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      memoryCatalog = parsed as Product[];
      return memoryCatalog;
    }
  } catch {
    // Seed initial catalog file on first read
  }

  if (memoryCatalog) {
    return memoryCatalog;
  }

  const seeded = [...PRODUCTS];
  await writeCatalog(seeded);
  return seeded;
}

export async function getCatalogProductBySlug(
  slugOrId: string
): Promise<Product | undefined> {
  const products = await getAllProducts();
  return products.find((p) => p.slug === slugOrId || p.id === slugOrId);
}

export async function filterCatalogProducts(params: {
  category?: string;
  query?: string;
  sort?: string;
}): Promise<Product[]> {
  let list = [...(await getAllProducts())];

  if (params.category && params.category !== "All") {
    list = list.filter((p) => p.category === params.category);
  }

  if (params.query && params.query.trim()) {
    const q = params.query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.originRegion.toLowerCase().includes(q) ||
        p.materials.some((m) => m.toLowerCase().includes(q))
    );
  }

  switch (params.sort) {
    case "price-asc":
      list.sort((a, b) => a.priceUsd - b.priceUsd);
      break;
    case "price-desc":
      list.sort((a, b) => b.priceUsd - a.priceUsd);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default:
      break;
  }

  return list;
}

export interface CreateProductInput {
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceUsd: number;
  compareAtUsd?: number;
  weightGrams: number;
  dimensions: string;
  isFragile: boolean;
  originRegion: string;
  artisanName: string;
  artisanRole: string;
  craftHours: number;
  hsCode: string;
  materials: string[];
  careInstructions: string;
  description: string;
  variants: string[];
  image?: string;
  badge?: string;
  inStock: number;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createCatalogProduct(
  input: CreateProductInput
): Promise<Product> {
  const products = await getAllProducts();
  const baseSlug = slugify(input.name) || `craft-${Date.now()}`;
  const slug = products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
    : baseSlug;

  const newProduct: Product = {
    id: `prod-${slug}`,
    slug,
    name: input.name.trim(),
    subtitle: input.subtitle.trim(),
    category: input.category,
    priceUsd: Math.max(1, Number(input.priceUsd)),
    compareAtUsd:
      input.compareAtUsd && Number(input.compareAtUsd) > Number(input.priceUsd)
        ? Number(input.compareAtUsd)
        : undefined,
    weightGrams: Math.max(50, Math.round(Number(input.weightGrams))),
    dimensions: input.dimensions.trim() || "Handcrafted Standard",
    isFragile: Boolean(input.isFragile),
    originRegion: input.originRegion.trim() || "Kathmandu Artisan Guild",
    artisanName: input.artisanName.trim() || "Guild Collective",
    artisanRole: input.artisanRole.trim() || "Master Artisan",
    craftHours: Math.max(1, Math.round(Number(input.craftHours) || 8)),
    hsCode: input.hsCode.trim() || "6214.20",
    materials:
      input.materials.length > 0
        ? input.materials
        : ["100% Natural Handmade Materials"],
    careInstructions:
      input.careInstructions.trim() ||
      "Handle with care; packaged for international air transit.",
    description:
      input.description.trim() ||
      "Small-batch handcrafted piece prepared for worldwide export.",
    variants:
      input.variants.length > 0 ? input.variants : ["Natural Artisan Finish"],
    image: input.image?.trim() || "/images/pashmina-throw.jpg",
    badge: input.badge?.trim() || undefined,
    rating: 5.0,
    reviewCount: 1,
    inStock: Math.max(0, Math.round(Number(input.inStock))),
  };

  const updated = [newProduct, ...products];
  await writeCatalog(updated);
  return newProduct;
}

export async function updateCatalogProduct(
  id: string,
  patch: Partial<Product>
): Promise<Product | null> {
  const products = await getAllProducts();
  const idx = products.findIndex((p) => p.id === id || p.slug === id);
  if (idx === -1) return null;

  const current = products[idx];
  const updatedProduct: Product = {
    ...current,
    ...patch,
    id: current.id,
    slug: current.slug,
    priceUsd:
      patch.priceUsd !== undefined
        ? Math.max(1, Number(patch.priceUsd))
        : current.priceUsd,
    weightGrams:
      patch.weightGrams !== undefined
        ? Math.max(50, Math.round(Number(patch.weightGrams)))
        : current.weightGrams,
    inStock:
      patch.inStock !== undefined
        ? Math.max(0, Math.round(Number(patch.inStock)))
        : current.inStock,
  };

  const next = [...products];
  next[idx] = updatedProduct;
  await writeCatalog(next);
  return updatedProduct;
}

export async function deleteCatalogProduct(id: string): Promise<boolean> {
  const products = await getAllProducts();
  const next = products.filter((p) => p.id !== id && p.slug !== id);
  if (next.length === products.length) return false;
  await writeCatalog(next);
  return true;
}

export async function decrementCatalogStock(
  items: Array<{ productId: string; quantity: number }>
): Promise<void> {
  const products = await getAllProducts();
  let changed = false;

  const updated = products.map((product) => {
    const ordered = items
      .filter((i) => i.productId === product.id || i.productId === product.slug)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (ordered <= 0) return product;
    changed = true;
    return {
      ...product,
      inStock: Math.max(0, product.inStock - ordered),
    };
  });

  if (changed) {
    await writeCatalog(updated);
  }
}
