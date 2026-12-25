import { NextRequest, NextResponse } from "next/server";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin@portfolio2024";
const SECRET = process.env.ADMIN_JWT_SECRET ?? "portfolio-admin-secret-key-2024";

// Simple HMAC-less token: base64(payload).base64(sig) — no external deps
function makeToken(payload: object): string {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString("base64url");
  const sig = Buffer.from(SECRET + data).toString("base64url").slice(0, 32);
  return `${data}.${sig}`;
}

export function verifyToken(token: string): boolean {
  try {
    const [data, sig] = token.split(".");
    const expected = Buffer.from(SECRET + data).toString("base64url").slice(0, 32);
    if (sig !== expected) return false;
    const payload = JSON.parse(Buffer.from(data, "base64url").toString());
    // 24h expiry
    return Date.now() - payload.iat < 86400000;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  const token = makeToken({ role: "admin" });
  return NextResponse.json({ token });
}
