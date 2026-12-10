import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "./env";
import { HttpError } from "./http";
import { supabaseAdmin } from "./supabase-admin";

export const AUTH_COOKIE_NAME = "starbud_admin";

export interface AdminClaims {
  sub: string;
  email: string;
  role: "admin";
}

function readToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    if (token) return token;
  }
  return request.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function requireAdmin(request: NextRequest): Promise<AdminClaims> {
  const token = readToken(request);
  if (!token) {
    throw new HttpError(401, "Sesi admin diperlukan.", "UNAUTHORIZED");
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    throw new HttpError(
      401,
      "Sesi admin tidak valid atau sudah kedaluwarsa.",
      "UNAUTHORIZED",
    );
  }

  return {
    sub: data.user.id,
    email: data.user.email ?? "",
    role: "admin",
  };
}

export const authCookieOptions = {
  httpOnly: true,
  secure: serverEnv.isProduction,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60,
};

export function setAuthCookie(response: NextResponse, token: string) {
  response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions);
}

export function clearAuthCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
}
