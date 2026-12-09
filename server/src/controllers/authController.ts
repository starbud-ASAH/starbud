import type { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { appConfig } from "../config/validateEnv";
import { assertRecord, assertString } from "../utils/validators";
import { HttpError } from "../utils/httpErrors";
import { clearAuthCookie, setAuthCookie } from "../middlewares/requireAuth";

export async function loginHandler(request: Request, response: Response) {
  const body = assertRecord(request.body, "Body");
  const email = assertString(body.email, "Email");
  const password = assertString(body.password, "Kata sandi");

  const supabase = createClient(appConfig.supabaseUrl, appConfig.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session || !data.user) {
    throw new HttpError(401, error?.message || "Email atau kata sandi salah.", "INVALID_CREDENTIALS");
  }

  setAuthCookie(response, data.session.access_token);
  response.json({
    admin: {
      sub: data.user.id,
      email: data.user.email ?? email,
      role: "admin" as const,
    },
    token: data.session.access_token,
  });
}

export function meHandler(request: Request, response: Response) {
  response.json({ admin: request.admin });
}

export function logoutHandler(_request: Request, response: Response) {
  clearAuthCookie(response);
  response.status(204).end();
}
