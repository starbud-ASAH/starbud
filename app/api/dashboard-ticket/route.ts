import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import crypto from "crypto";

const STREAMLIT_BASE_URL =
  "https://dashboard-starbud-capstone-a26.streamlit.app/?embed=true";

export async function GET() {
  const secretStr = process.env.DASHBOARD_TICKET_SECRET;
  if (!secretStr || secretStr.length < 32) {
    return NextResponse.json(
      { error: "DASHBOARD_TICKET_SECRET belum diatur atau kurang dari 32 karakter." },
      { status: 500 },
    );
  }

  // TODO: Ganti sub dengan user.id asli dari sesi Supabase Auth admin yang sudah terverifikasi
  const adminSub = process.env.DEV_ADMIN_SUB || "ganti-dengan-uuid-user-admin-supabase";
  const role = process.env.ADMIN_ROLE || "admin";

  const key = new TextEncoder().encode(secretStr);
  const tiket = await new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminSub)
    .setIssuer("starbud-website")
    .setAudience("starbud-dashboard")
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime("90s") // <= 120 detik sesuai MAKS_UMUR_TIKET_DETIK
    .sign(key);

  const url = `${STREAMLIT_BASE_URL}&tiket=${encodeURIComponent(tiket)}`;
  return NextResponse.json({ url, tiket });
}