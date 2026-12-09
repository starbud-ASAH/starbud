import type { NextFunction, Request, Response } from "express";
import { appConfig } from "../config/validateEnv";
import { supabaseAdmin } from "../lib/supabaseAdmin";
import { HttpError } from "../utils/httpErrors";

export interface AdminClaims {
  sub: string;
  email: string;
  role: "admin";
}

declare module "express-serve-static-core" {
  interface Request {
    admin?: AdminClaims;
    accessToken?: string;
  }
}

export const authCookieOptions = {
  httpOnly: true,
  secure: appConfig.isProduction,
  sameSite: appConfig.isProduction ? ("none" as const) : ("lax" as const),
  path: "/",
  maxAge: 60 * 60 * 1000,
};

function readToken(request: Request): string | null {
  const header = request.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim();
  const cookie = request.cookies?.[appConfig.cookies.name];
  return typeof cookie === "string" && cookie ? cookie : null;
}

export async function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const token = readToken(request);
  if (!token) {
    next(new HttpError(401, "Sesi admin diperlukan.", "UNAUTHORIZED"));
    return;
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      next(new HttpError(401, "Sesi admin tidak valid atau sudah kedaluwarsa.", "UNAUTHORIZED"));
      return;
    }
    request.admin = {
      sub: data.user.id,
      email: data.user.email ?? "",
      role: "admin",
    };
    request.accessToken = token;
    next();
  } catch {
    next(new HttpError(401, "Sesi admin tidak valid atau sudah kedaluwarsa.", "UNAUTHORIZED"));
  }
}

export function setAuthCookie(response: Response, token: string) {
  response.cookie(appConfig.cookies.name, token, authCookieOptions);
}

export function clearAuthCookie(response: Response) {
  response.clearCookie(appConfig.cookies.name, { ...authCookieOptions, maxAge: undefined });
}
