import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getAllProducts,
  createCatalogProduct,
  updateCatalogProduct,
  deleteCatalogProduct,
  type CreateProductInput,
} from "@/lib/catalogStore";
import type { Product } from "@/lib/catalog";

export async function GET() {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const products = await getAllProducts();
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json() as CreateProductInput;
  const product = await createCatalogProduct(body);
  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json() as { id: string; patch: Partial<Product> };
  if (!body.id)
    return NextResponse.json({ error: "id required" }, { status: 400 });

  const updated = await updateCatalogProduct(body.id, body.patch);
  if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ product: updated });
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const ok = await deleteCatalogProduct(id);
  if (!ok) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
