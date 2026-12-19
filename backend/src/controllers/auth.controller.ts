import { createClient } from "@supabase/supabase-js";
import { AppResponse as NextResponse, type AppRequest as NextRequest } from "../lib/web-http.js";
import {
  ADMIN_ROLE,
  AUTH_REFRESH_COOKIE_NAME,
  clearAuthCookie,
  createAdminSessionExpiresAt,
  getAdminSessionExpiresAt,
  hasAdminRole,
  requireAdmin,
  setAuthCookie,
  setAdminSessionCookie,
  setRefreshCookie,
} from "../middlewares/auth.js";
import { serverEnv } from "../config/env.js";
import { HttpError, readJson } from "../middlewares/http.js";
import {
  clientIp,
  rateLimit,
  rateLimitResponse,
  resetRateLimit,
} from "../middlewares/rate-limit.js";
import { loginSchema, parseWith } from "../schemas/schemas.js";

const LOGIN_WINDOW_MS = 15 * 60_000;

export async function loginHandler(request: NextRequest) {
  const ip = clientIp(request);
  const ipKey = `login:ip:${ip}`;
  const ipLimit = rateLimit(ipKey, 30, LOGIN_WINDOW_MS);
  if (ipLimit.limited) {
    return rateLimitResponse(
      ipLimit.retryAfter,
      "Terlalu banyak percobaan masuk. Coba lagi dalam beberapa menit.",
    );
  }

  const { email, password } = parseWith(loginSchema, await readJson(request));

  const emailKey = `login:email:${email.toLowerCase()}`;
  const emailLimit = rateLimit(emailKey, 10, LOGIN_WINDOW_MS);
  if (emailLimit.limited) {
    return rateLimitResponse(
      emailLimit.retryAfter,
      "Terlalu banyak percobaan masuk untuk akun ini. Coba lagi dalam beberapa menit.",
    );
  }

  const supabase = createClient(
    serverEnv.supabaseUrl,
    serverEnv.supabaseServiceRoleKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session || !data.user) {
    if (error?.status === 429) {
      return rateLimitResponse(
        60,
        "Layanan masuk sedang membatasi percobaan. Coba lagi sebentar lagi.",
      );
    }
    if (
      (error?.status ?? 0) >= 500 ||
      error?.name === "AuthRetryableFetchError" ||
      error?.name === "AuthUnknownError"
    ) {
      throw new HttpError(
        502,
        "Layanan masuk sedang tidak tersedia. Coba lagi beberapa saat lagi.",
        "AUTH_UNAVAILABLE",
      );
    }
    throw new HttpError(
      401,
      "Email atau kata sandi salah.",
      "INVALID_CREDENTIALS",
    );
  }

  if (!hasAdminRole(data.user.app_metadata)) {
    throw new HttpError(
      403,
      "Akun ini tidak memiliki akses admin. Minta pengelola memberi role admin pada akun Anda.",
      "FORBIDDEN",
    );
  }

  resetRateLimit(ipKey);
  resetRateLimit(emailKey);

  const sessionExpiresAt = createAdminSessionExpiresAt();
  const response = NextResponse.json({
    admin: {
      sub: data.user.id,
      email: data.user.email ?? email,
      role: ADMIN_ROLE,
    },
    sessionExpiresAt,
  });
  setAuthCookie(response, data.session.access_token);
  setRefreshCookie(response, data.session.refresh_token);
  setAdminSessionCookie(response, sessionExpiresAt);
  return response;
}

export async function refreshHandler(request: NextRequest) {
  const sessionExpiresAt = getAdminSessionExpiresAt(request);
  const refreshToken = request.cookies.get(AUTH_REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken || sessionExpiresAt === null) {
    const response = NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Sesi admin telah berakhir. Silakan masuk kembali.",
        },
      },
      { status: 401 },
    );
    clearAuthCookie(response);
    return response;
  }

  const { data, error } = await supabaseRefreshSession(refreshToken);
  if (error || !data.session || !data.user) {
    if (
      (error?.status ?? 0) >= 500 ||
      error?.name === "AuthRetryableFetchError" ||
      error?.name === "AuthUnknownError"
    ) {
      throw new HttpError(
        502,
        "Layanan masuk sedang tidak tersedia. Coba lagi beberapa saat lagi.",
        "AUTH_UNAVAILABLE",
      );
    }

    const response = NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Sesi admin telah berakhir. Silakan masuk kembali.",
        },
      },
      { status: 401 },
    );
    clearAuthCookie(response);
    return response;
  }

  if (!hasAdminRole(data.user.app_metadata)) {
    const response = NextResponse.json(
      {
        error: {
          code: "FORBIDDEN",
          message:
            "Akun ini tidak memiliki akses admin. Minta pengelola memberi role admin pada akun Anda.",
        },
      },
      { status: 403 },
    );
    clearAuthCookie(response);
    return response;
  }

  const response = NextResponse.json({
    admin: {
      sub: data.user.id,
      email: data.user.email ?? "",
      role: ADMIN_ROLE,
    },
    sessionExpiresAt,
  });
  setAuthCookie(response, data.session.access_token);
  setRefreshCookie(response, data.session.refresh_token);
  setAdminSessionCookie(response, sessionExpiresAt);
  return response;
}

export async function meHandler(request: NextRequest) {
  const sessionExpiresAt = getAdminSessionExpiresAt(request);
  if (sessionExpiresAt === null) {
    throw new HttpError(
      401,
      "Sesi admin telah berakhir. Silakan masuk kembali.",
      "UNAUTHORIZED",
    );
  }
  const admin = await requireAdmin(request);
  return NextResponse.json({
    admin,
    sessionExpiresAt,
  });
}

export function logoutHandler() {
  const response = new NextResponse(null, { status: 204 });
  clearAuthCookie(response);
  return response;
}

async function supabaseRefreshSession(refreshToken: string) {
  const supabase = createClient(
    serverEnv.supabaseUrl,
    serverEnv.supabaseServiceRoleKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return supabase.auth.refreshSession({ refresh_token: refreshToken });
}
