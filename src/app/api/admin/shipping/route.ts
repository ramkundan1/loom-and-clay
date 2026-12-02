import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getShippingConfig, updateShippingConfig, updateShippingCountry } from "@/lib/shippingStore";

export async function GET() {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const config = await getShippingConfig();
  return NextResponse.json({ config });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json() as {
    freeStandardShippingUsd?: number;
    countryCode?: string;
    countryPatch?: Record<string, unknown>;
  };

  if (body.countryCode && body.countryPatch) {
    const result = await updateShippingCountry(body.countryCode, body.countryPatch as never);
    if (!result) return NextResponse.json({ error: "Country not found" }, { status: 404 });
    return NextResponse.json({ config: result });
  }

  if (body.freeStandardShippingUsd !== undefined) {
    const config = await updateShippingConfig({ freeStandardShippingUsd: body.freeStandardShippingUsd });
    return NextResponse.json({ config });
  }

  return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
}
