import "server-only";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { cache } from "react";
import { serverEnv } from "./env";
import { HttpError } from "./http";
import { supabaseAdmin } from "./supabase-admin";

export const AUTH_COOKIE_NAME = "starbud_admin";
export const ADMIN_ROLE = "admin";

export interface AdminClaims {
  sub: string;
  email: string;
  role: "admin";
}

export function hasAdminRole(
  appMetadata: Record<string, unknown> | undefined | null,
): boolean {
  return appMetadata?.role === ADMIN_ROLE;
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

  if (!hasAdminRole(data.user.app_metadata)) {
    throw new HttpError(
      403,
      "Akun ini tidak memiliki akses admin. Minta pengelola memberi role admin pada akun Anda.",
      "FORBIDDEN",
    );
  }

  return {
    sub: data.user.id,
    email: data.user.email ?? "",
    role: "admin",
  };
}

export const getAdminSession = cache(async (): Promise<AdminClaims | null> => {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user || !hasAdminRole(data.user.app_metadata)) {
    return null;
  }

  return {
    sub: data.user.id,
    email: data.user.email ?? "",
    role: "admin",
  };
});

export const authCookieOptions = {  httpOnly: true,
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
