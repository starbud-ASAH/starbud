import { createClient } from "@supabase/supabase-js";
import { AppResponse as NextResponse, type AppRequest as NextRequest } from "../web-http";
import {
  ADMIN_ROLE,
  clearAuthCookie,
  hasAdminRole,
  requireAdmin,
  setAuthCookie,
} from "../auth";
import { serverEnv } from "../env";
import { HttpError, readJson } from "../http";
import {
  clientIp,
  rateLimit,
  rateLimitResponse,
  resetRateLimit,
} from "../rate-limit";
import { loginSchema, parseWith } from "../schemas";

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

  const response = NextResponse.json({
    admin: {
      sub: data.user.id,
      email: data.user.email ?? email,
      role: ADMIN_ROLE,
    },
  });
  setAuthCookie(response, data.session.access_token);
  return response;
}

export async function meHandler(request: NextRequest) {
  const admin = await requireAdmin(request);
  return NextResponse.json({ admin });
}

export function logoutHandler() {
  const response = new NextResponse(null, { status: 204 });
  clearAuthCookie(response);
  return response;
}
