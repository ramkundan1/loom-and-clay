import { NextRequest, NextResponse } from "next/server";
import { filterProducts } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? undefined;
  const query = searchParams.get("q") ?? undefined;
  const sort = searchParams.get("sort") ?? undefined;

  const products = filterProducts({ category, query, sort });
  return NextResponse.json({ products, total: products.length });
}
