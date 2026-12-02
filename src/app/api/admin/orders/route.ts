import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { listRecentOrders, updateOrder } from "@/lib/orders";

export async function GET() {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await listRecentOrders(100);
  return NextResponse.json({ orders });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json() as { orderNumber: string; patch: Record<string, unknown> };
  if (!body.orderNumber)
    return NextResponse.json({ error: "orderNumber required" }, { status: 400 });

  const updated = await updateOrder(body.orderNumber, body.patch);
  if (!updated) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  return NextResponse.json({ order: updated });
}
