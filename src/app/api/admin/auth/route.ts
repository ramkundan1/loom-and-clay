import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionToken,
  createAdminSessionToken,
  getAdminPasscode,
  ADMIN_COOKIE_NAME,
} from "@/lib/adminAuth";

export async function POST(request: NextRequest) {
  const configuredPasscode = getAdminPasscode();
  if (!configuredPasscode) {
    return NextResponse.json(
      { error: "ADMIN_PASSCODE is not configured on the server." },
      { status: 500 }
    );
  }

  const body = await request.json() as { passcode?: string };
  if (!body.passcode?.trim())
    return NextResponse.json({ error: "Passcode required" }, { status: 400 });

  if (body.passcode.trim() !== configuredPasscode)
    return NextResponse.json({ error: "Incorrect passcode" }, { status: 401 });

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "ADMIN_PASSCODE is not configured on the server." },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    path: "/",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authenticated = verifyAdminSessionToken(token);
  return NextResponse.json({ authenticated });
}
