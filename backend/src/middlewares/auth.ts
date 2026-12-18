import { serverEnv } from "../config/env.js";
import { HttpError } from "./http.js";
import { supabaseAdmin } from "../config/supabase.js";
import type { AppRequest, AppResponse } from "../lib/web-http.js";

export const AUTH_COOKIE_NAME = "starbud_admin";
export const AUTH_REFRESH_COOKIE_NAME = "starbud_admin_refresh";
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

function readToken(request: AppRequest): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    if (token) return token;
  }
  return request.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function requireAdmin(request: AppRequest): Promise<AdminClaims> {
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

const useCrossSiteCookie =
  serverEnv.isProduction || process.env.COOKIE_SAMESITE === "none";

export const authCookieOptions = {
  httpOnly: true,
  secure: useCrossSiteCookie,
  sameSite: (useCrossSiteCookie ? "none" : "lax") as "none" | "lax",
  path: "/",
  maxAge: 60 * 60,
};

const refreshCookieOptions = {
  ...authCookieOptions,
  maxAge: 60 * 60 * 24 * 30,
};

export function setAuthCookie(response: AppResponse, token: string) {
  response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions);
}

export function setRefreshCookie(response: AppResponse, token: string) {
  response.cookies.set(AUTH_REFRESH_COOKIE_NAME, token, refreshCookieOptions);
}

export function clearAuthCookie(response: AppResponse) {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(AUTH_REFRESH_COOKIE_NAME, "", {
    ...refreshCookieOptions,
    maxAge: 0,
  });
}
