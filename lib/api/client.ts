import type { NewsArticle, NewsInput } from "@/lib/repositories/news";
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const AUTH_TOKEN_KEY = "adm_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (!token) {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      return;
    }
    window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {}
}

function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseJson(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return null;
  return response.json() as Promise<unknown>;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body instanceof FormData ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError(0, "NETWORK_ERROR", `Tidak bisa terhubung ke server API (${API_BASE_URL}). Pastikan server backend berjalan.`);
  }
  if (!response.ok) {
    const data = await parseJson(response);
    const errorMessage =
      data && typeof data === "object" && "error" in data && data.error && typeof data.error === "object" && "message" in data.error
        ? String(data.error.message)
        : `Permintaan gagal (${response.status}).`;
    const code =
      data && typeof data === "object" && "error" in data && data.error && typeof data.error === "object" && "code" in data.error
        ? String(data.error.code)
        : "REQUEST_ERROR";
    throw new ApiRequestError(response.status, code, errorMessage);
  }
  if (response.status === 204) return undefined as T;
  const data = await parseJson(response);
  return data as T;
}

export async function apiLogin(email: string, password: string) {
  const data = await request<{ admin: { sub: string; email: string; role: "admin" }; token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function apiMe() {
  return request<{ admin: { sub: string; email: string; role: "admin" } }>("/api/auth/me");
}

export async function apiLogout() {
  try { await request<void>("/api/auth/logout", { method: "POST" }); } finally { setAuthToken(null); }
}

export async function fetchBootstrap(visitorId?: string) { return request<Record<string, unknown>>(`/api/public/bootstrap${visitorId ? `?visitorId=${encodeURIComponent(visitorId)}` : ""}`); }
export async function fetchMenuData() { return request<{ items: unknown[]; categories: string[] }>("/api/public/menu"); }
export async function fetchSiteSettings() { return request<{ settings: Record<string, string> }>("/api/public/settings"); }
export async function fetchGalleryItems() { return request<{ items: unknown[] }>("/api/public/gallery"); }
export async function fetchPromoData() { return request<{ promo: Record<string, unknown> }>("/api/public/promo"); }
export async function fetchHeroSlides() { return request<{ items: unknown[] }>("/api/public/hero-slides"); }
export async function fetchStorySteps() { return request<{ items: unknown[] }>("/api/public/story-steps"); }
export async function fetchFavorites(visitorId: string) { return request<{ favorites: number[] }>(`/api/public/favorites/${encodeURIComponent(visitorId)}`); }
export async function addFavoriteItem(visitorId: string, menuId: number) { return request<{ ok: true }>("/api/public/favorites", { method: "POST", body: JSON.stringify({ visitorId, menuId }) }); }
export async function removeFavoriteItem(visitorId: string, menuId: number) { return request<void>(`/api/public/favorites/${encodeURIComponent(visitorId)}/${menuId}`, { method: "DELETE" }); }
export async function fetchAiArchive() { return request<{ items: unknown[] }>("/api/public/ai"); }
export interface ChatbotApiReply {
  jawaban: string;
  suggestions: string[];
  source: "ai" | "local";
  meta?: {
    route?: string;
    intent?: string;
    kategori?: string | null;
    score?: number;
    generationMode?: string;
    latencyMs?: number;
  };
}
export async function askChatbot(question: string) {
  return request<ChatbotApiReply>("/api/public/chat", {
    method: "POST",
    body: JSON.stringify({ pertanyaan: question }),
  });
}
export async function fetchActivityLogs() { return request<{ items: string[] }>("/api/public/activity"); }
export async function fetchPublicNewsItems() {
  const data = await request<{ items: NewsArticle[] }>("/api/public/news");
  return data.items;
}
export async function fetchPublicNewsArticle(slug: string) {
  const data = await request<{ item: NewsArticle }>(`/api/public/news/${encodeURIComponent(slug)}`);
  return data.item;
}
export async function fetchAdminNewsItems() {
  const data = await request<{ items: NewsArticle[] }>("/api/admin/news");
  return data.items;
}
export async function createAdminNews(input: NewsInput) {
  const data = await request<{ item: NewsArticle }>("/api/admin/news", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.item;
}
export async function updateAdminNews(id: number, input: NewsInput) {
  const data = await request<{ item: NewsArticle }>(`/api/admin/news/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.item;
}
export async function deleteAdminNews(id: number) {
  return request<void>(`/api/admin/news/${id}`, { method: "DELETE" });
}
export async function saveMenuData(items: unknown[]) { return request<{ items: unknown[]; categories: string[] }>("/api/admin/menu", { method: "PUT", body: JSON.stringify({ items }) }); }
export async function saveSiteSettings(settings: Record<string, string>) { return request<{ settings: Record<string, string> }>("/api/admin/settings", { method: "PUT", body: JSON.stringify({ settings }) }); }
export async function savePromoData(promo: Record<string, unknown>) { return request<{ promo: Record<string, unknown> }>("/api/admin/promo", { method: "PUT", body: JSON.stringify({ promo }) }); }
export async function saveHeroSlidesData(slides: unknown[]) { return request<{ items: unknown[] }>("/api/admin/hero-slides", { method: "PUT", body: JSON.stringify({ slides }) }); }
export async function saveStoryStepsData(steps: unknown[]) { return request<{ items: unknown[] }>("/api/admin/story-steps", { method: "PUT", body: JSON.stringify({ steps }) }); }
export async function createGalleryItemApi(payload: { src: string; title?: string }) { return request<{ items: unknown[] }>("/api/admin/gallery", { method: "POST", body: JSON.stringify(payload) }); }
export async function updateGalleryItemApi(id: number, payload: Record<string, unknown>) { return request<{ items: unknown[] }>(`/api/admin/gallery/${id}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export async function deleteGalleryItemApi(id: number) { return request<{ items: unknown[] }>(`/api/admin/gallery/${id}`, { method: "DELETE" }); }
export async function uploadMediaFile(file: File, folder: string) {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  return request<{ url: string; path: string }>("/api/admin/uploads", { method: "POST", body: form });
}
export async function fetchDashboardTicket() { return request<{ url: string; tiket: string }>("/api/admin/dashboard-ticket"); }
