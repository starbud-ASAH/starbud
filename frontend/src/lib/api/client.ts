import axios, { type AxiosRequestConfig } from "axios";
import type { MenuItem } from "@/lib/data";
import type { NewsArticle, NewsInput } from "@/lib/types/news";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
});

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let refreshInFlight: Promise<void> | null = null;

function refreshAdminSession(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = request<void>(
      "/api/auth/refresh",
      { method: "POST" },
      false,
    ).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

function getFallbackErrorMessage(status: number): string {
  if (status === 401) return "Sesi Anda telah berakhir. Silakan masuk kembali.";
  if (status === 403) return "Anda tidak memiliki akses untuk tindakan ini.";
  if (status === 429) return "Terlalu banyak permintaan. Coba lagi sebentar lagi.";
  if (status >= 500) return "Server sedang bermasalah. Coba lagi beberapa saat lagi.";
  return "Permintaan tidak dapat diproses.";
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  refreshOnUnauthorized = true,
): Promise<T> {
  const resolvedPath =
    path.startsWith("/api/") && !path.startsWith("/api/v1/")
      ? path.replace(/^\/api\//, "/api/v1/")
      : path;
  const isFormData = init.body instanceof FormData;
  const config: AxiosRequestConfig = {
    url: resolvedPath,
    method: (init.method ?? "GET") as AxiosRequestConfig["method"],
    data: init.body,
    headers: {
      ...(isFormData ? {} : { "content-type": "application/json" }),
      ...(init.headers as Record<string, string> | undefined),
    },
  };

  try {
    const response = await apiClient.request<T>(config);
    if (response.status === 204) return undefined as T;
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        throw new ApiRequestError(
          0,
          "NETWORK_ERROR",
          "Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.",
        );
      }
      const status = error.response.status;
      if (status === 401 && refreshOnUnauthorized) {
        try {
          await refreshAdminSession();
          return request<T>(path, init, false);
        } catch (refreshError) {
          if (
            refreshError instanceof ApiRequestError &&
            refreshError.status !== 401
          ) {
            throw refreshError;
          }
        }
      }
      const data: unknown = error.response.data;
      const errorObj =
        data &&
        typeof data === "object" &&
        "error" in data &&
        data.error &&
        typeof data.error === "object"
          ? (data.error as { message?: unknown; code?: unknown })
          : null;
      const message =
        errorObj && "message" in errorObj && errorObj.message
          ? String(errorObj.message)
          : getFallbackErrorMessage(status);
      const code =
        errorObj && "code" in errorObj && errorObj.code
          ? String(errorObj.code)
          : "REQUEST_ERROR";
      throw new ApiRequestError(status, code, message);
    }
    throw new ApiRequestError(
      0,
      "NETWORK_ERROR",
      "Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.",
    );
  }
}

export async function apiLogin(email: string, password: string) {
  const data = await request<{
    admin: { sub: string; email: string; role: "admin" };
    sessionExpiresAt: number;
  }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    false,
  );
  return data;
}

export async function apiMe() {
  return request<{
    admin: { sub: string; email: string; role: "admin" };
    sessionExpiresAt: number;
  }>("/api/auth/me");
}

export async function apiLogout() {
  await request<void>("/api/auth/logout", { method: "POST" }, false);
}

export async function fetchAdminBootstrap() {
  return request<Record<string, unknown>>("/api/admin/bootstrap");
}

export async function fetchBootstrap(visitorId?: string) {
  return request<Record<string, unknown>>(
    `/api/public/bootstrap${visitorId ? `?visitorId=${encodeURIComponent(visitorId)}` : ""}`,
  );
}
export async function fetchMenuData() {
  return request<{ items: MenuItem[]; categories: string[] }>("/api/public/menu");
}
export async function fetchSiteSettings() {
  return request<{ settings: Record<string, string> }>("/api/public/settings");
}
export async function fetchGalleryItems() {
  return request<{ items: unknown[] }>("/api/public/gallery");
}
export async function fetchPromoData() {
  return request<{ promo: Record<string, unknown> }>("/api/public/promo");
}
export async function fetchHeroSlides() {
  return request<{ items: unknown[] }>("/api/public/hero-slides");
}
export async function fetchStorySteps() {
  return request<{ items: unknown[] }>("/api/public/story-steps");
}
export async function fetchFavorites(visitorId: string) {
  return request<{ favorites: number[] }>(
    `/api/public/favorites/${encodeURIComponent(visitorId)}`,
  );
}
export async function addFavoriteItem(visitorId: string, menuId: number) {
  return request<{ ok: true }>("/api/public/favorites", {
    method: "POST",
    body: JSON.stringify({ visitorId, menuId }),
  });
}
export async function removeFavoriteItem(visitorId: string, menuId: number) {
  return request<void>(
    `/api/public/favorites/${encodeURIComponent(visitorId)}/${menuId}`,
    { method: "DELETE" },
  );
}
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
export async function fetchPublicNewsItems() {
  const data = await request<{ items: NewsArticle[] }>("/api/public/news");
  return data.items;
}
export async function fetchPublicNewsArticle(slug: string) {
  const data = await request<{ item: NewsArticle }>(
    `/api/public/news/${encodeURIComponent(slug)}`,
  );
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
export interface AiArchiveRecord {
  id: number;
  h: string;
  c: string;
  t: string;
  f: string;
}
export async function fetchAiArchive() {
  const data = await request<{ items: AiArchiveRecord[] }>("/api/admin/ai");
  return data.items;
}
export async function createAiArchiveItem(
  item: Omit<AiArchiveRecord, "id">,
) {
  const data = await request<{ item: AiArchiveRecord }>("/api/admin/ai", {
    method: "POST",
    body: JSON.stringify({ item }),
  });
  return data.item;
}
export async function deleteAiArchiveItem(id: string) {
  return request<void>(`/api/admin/ai/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
export async function saveMenuData(items: unknown[]) {
  return request<{ items: unknown[]; categories: string[] }>("/api/admin/menu", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });
}
export async function saveSiteSettings(settings: Record<string, string>) {
  return request<{ settings: Record<string, string> }>("/api/admin/settings", {
    method: "PUT",
    body: JSON.stringify({ settings }),
  });
}
export async function savePromoData(promo: Record<string, unknown>) {
  return request<{ promo: Record<string, unknown> }>("/api/admin/promo", {
    method: "PUT",
    body: JSON.stringify({ promo }),
  });
}
export async function saveHeroSlidesData(slides: unknown[]) {
  return request<{ items: unknown[] }>("/api/admin/hero-slides", {
    method: "PUT",
    body: JSON.stringify({ slides }),
  });
}
export async function saveStoryStepsData(steps: unknown[]) {
  return request<{ items: unknown[] }>("/api/admin/story-steps", {
    method: "PUT",
    body: JSON.stringify({ steps }),
  });
}
export async function createGalleryItemApi(payload: { src: string; title?: string }) {
  return request<{ items: unknown[] }>("/api/admin/gallery", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export async function updateGalleryItemApi(
  id: number,
  payload: Record<string, unknown>,
) {
  return request<{ items: unknown[] }>(`/api/admin/gallery/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
export async function deleteGalleryItemApi(id: number) {
  return request<{ items: unknown[] }>(`/api/admin/gallery/${id}`, {
    method: "DELETE",
  });
}
export async function uploadMediaFile(file: File, folder: string) {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  return request<{ url: string; path: string }>("/api/admin/uploads", {
    method: "POST",
    body: form,
  });
}
export async function generateContentIdea(file: File, brief: string) {
  const form = new FormData();
  form.append("image", file);
  form.append("brief", brief);
  return request<{ caption: string; model: string | null }>(
    "/api/admin/ai/generate",
    {
      method: "POST",
      body: form,
    },
  );
}
export async function fetchDashboardTicket() {
  return request<{ url: string; tiket: string }>("/api/admin/dashboard-ticket");
}
