import { cookies } from "next/headers";

export interface AdminClaims {
  sub: string;
  email: string;
  role: "admin";
}

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000"
  ).replace(/\/+$/, "");
}

export async function fetchBackendSsr<T>(path: string): Promise<T | null> {
  const cookieHeader = (await cookies()).toString();
  try {
    const response = await fetch(`${getApiBase()}${path}`, {
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getAdminSessionFromBackend(): Promise<AdminClaims | null> {
  const data = await fetchBackendSsr<{ admin?: AdminClaims }>("/api/v1/auth/me");
  return data?.admin ?? null;
}
