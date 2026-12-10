import "server-only";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  clearAuthCookie,
  requireAdmin,
  setAuthCookie,
} from "../auth";
import { serverEnv } from "../env";
import { HttpError, readJson } from "../http";
import { assertRecord, assertString } from "../validators";

export async function loginHandler(request: NextRequest) {
  const body = assertRecord(await readJson(request), "Body");
  const email = assertString(body.email, "Email");
  const password = assertString(body.password, "Kata sandi");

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
    throw new HttpError(
      401,
      error?.message || "Email atau kata sandi salah.",
      "INVALID_CREDENTIALS",
    );
  }

  const response = NextResponse.json({
    admin: {
      sub: data.user.id,
      email: data.user.email ?? email,
      role: "admin" as const,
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
