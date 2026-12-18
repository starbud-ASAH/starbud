import { createHmac, timingSafeEqual } from "node:crypto";
import { serverEnv } from "../config/env.js";
import { HttpError } from "./http.js";
import { supabaseAdmin } from "../config/supabase.js";
import type { AppRequest, AppResponse } from "../lib/web-http.js";

export const AUTH_COOKIE_NAME = "starbud_admin";
export const AUTH_REFRESH_COOKIE_NAME = "starbud_admin_refresh";
export const AUTH_SESSION_COOKIE_NAME = "starbud_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;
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
  if (getAdminSessionExpiresAt(request) === null) {
    throw new HttpError(
      401,
      "Sesi admin telah berakhir. Silakan masuk kembali.",
      "UNAUTHORIZED",
    );
  }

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

export function createAdminSessionExpiresAt(): number {
  return Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
}

export function getAdminSessionExpiresAt(
  request: AppRequest,
): number | null {
  const value = request.cookies.get(AUTH_SESSION_COOKIE_NAME)?.value;
  const [expiresAtValue, signature, ...rest] = value?.split(".") ?? [];
  if (
    rest.length > 0 ||
    !expiresAtValue ||
    !signature ||
    !/^\d+$/.test(expiresAtValue) ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return null;
  }

  const expiresAt = Number(expiresAtValue);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return null;

  const expected = createHmac("sha256", serverEnv.supabaseServiceRoleKey)
    .update(`starbud-admin-session:${expiresAtValue}`)
    .digest();
  const actual = Buffer.from(signature, "hex");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  return expiresAt;
}

export function setAdminSessionCookie(
  response: AppResponse,
  expiresAt: number,
) {
  const expiresAtValue = String(expiresAt);
  const signature = createHmac("sha256", serverEnv.supabaseServiceRoleKey)
    .update(`starbud-admin-session:${expiresAtValue}`)
    .digest("hex");
  response.cookies.set(
    AUTH_SESSION_COOKIE_NAME,
    `${expiresAtValue}.${signature}`,
    {
      ...authCookieOptions,
      maxAge: Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)),
    },
  );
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
  response.cookies.set(AUTH_SESSION_COOKIE_NAME, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
}
