import { promises as fs } from "fs";
import path from "path";
import type { CurrencyCode } from "./currency";
import type { ShippingMethodId } from "./shipping";

export type OrderStatus =
  | "Awaiting Stripe Payment"
  | "Paid — Preparing Export Parcel"
  | "Confirmed — Preparing Export Parcel"
  | "Packed & Customs Cleared"
  | "In Air Transit"
  | "Delivered";

export interface OrderLineItem {
  productId: string;
  slug: string;
  name: string;
  variant: string;
  quantity: number;
  unitPriceUsd: number;
  weightGrams: number;
  hsCode: string;
  image: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: "paid" | "pending" | "demo";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  trackingNumber?: string;
  stockDecremented?: boolean;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    stateOrProvince: string;
    postalCode: string;
    countryCode: string;
    countryName: string;
    giftNote?: string;
  };
  currency: CurrencyCode;
  shippingMethod: ShippingMethodId;
  carrierName: string;
  estimatedDays: string;
  totalWeightKg: number;
  subtotalUsd: number;
  shippingUsd: number;
  totalUsd: number;
  items: OrderLineItem[];
  customsDeclarationId: string;
}

const DATA_DIR = process.env.VERCEL
  ? "/tmp/loom-and-clay-data"
  : path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

const memoryOrders: OrderRecord[] = [];

async function writeAllOrders(orders: OrderRecord[]): Promise<void> {
  memoryOrders.splice(0, memoryOrders.length, ...orders);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  } catch {
    // Fallback gracefully to in-memory store if filesystem is read-only
  }
}

async function readAllOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as OrderRecord[];
    }
  } catch {
    // File may not exist yet on first run
  }
  return [...memoryOrders];
}

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  const existing = await readAllOrders();
  const withoutDup = existing.filter((o) => o.orderNumber !== order.orderNumber);
  const updated = [order, ...withoutDup];
  await writeAllOrders(updated);
  return order;
}

export async function updateOrder(
  orderNumber: string,
  patch: Partial<OrderRecord>
): Promise<OrderRecord | null> {
  const normalized = orderNumber.trim().toUpperCase();
  const existing = await readAllOrders();
  const idx = existing.findIndex(
    (o) => o.orderNumber.toUpperCase() === normalized
  );
  if (idx === -1) return null;

  const updatedOrder: OrderRecord = {
    ...existing[idx],
    ...patch,
    orderNumber: existing[idx].orderNumber,
  };
  const next = [...existing];
  next[idx] = updatedOrder;
  await writeAllOrders(next);
  return updatedOrder;
}

export async function getOrderByNumber(
  orderNumber: string
): Promise<OrderRecord | null> {
  const normalized = orderNumber.trim().toUpperCase();
  const orders = await readAllOrders();
  return orders.find((o) => o.orderNumber.toUpperCase() === normalized) ?? null;
}

export async function getOrderByStripeSessionId(
  sessionId: string
): Promise<OrderRecord | null> {
  const orders = await readAllOrders();
  return orders.find((o) => o.stripeSessionId === sessionId) ?? null;
}

export async function listRecentOrders(limit = 50): Promise<OrderRecord[]> {
  const orders = await readAllOrders();
  return orders.slice(0, limit);
}
