import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "loom_admin_session";

export function getAdminPasscode(): string | null {
  const envVal = process.env.ADMIN_PASSCODE?.trim();
  return envVal || null;
}

function signToken(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function createAdminSessionToken(): string | null {
  const passcode = getAdminPasscode();
  if (!passcode) return null;
  const ts = Date.now().toString();
  const sig = signToken(ts, passcode);
  return `${ts}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const passcode = getAdminPasscode();
  if (!token || !passcode) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [ts, sig] = parts;
  const expected = signToken(ts, passcode);
  if (sig.length !== expected.length) return false;
  const validSig = crypto.timingSafeEqual(
    Buffer.from(sig, "utf8"),
    Buffer.from(expected, "utf8")
  );
  if (!validSig) return false;

  const ageMs = Date.now() - Number(ts);
  const maxAgeMs = 1000 * 60 * 60 * 24 * 7; // 7 days
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < maxAgeMs;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
