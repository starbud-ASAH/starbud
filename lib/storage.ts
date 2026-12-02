"use client";

import { useSyncExternalStore } from "react";
import { INITIAL_MENU, type MenuItem, type SiteSettings } from "./data";

export interface AiArchiveItem {
  h: string;
  c: string;
  t: string;
  f: string;
}

export type GallerySettings = Record<string, string | number>;

const STORAGE_EVENT = "starbud-storage";

const DEFAULT_LOGS = [
  "Pembaruan harga menu sajian — Es Kopi Susu Gula Aren disesuaikan menjadi Rp 11.000.",
  "Penambahan 1 foto dokumentasi baru.",
];

const EMPTY_FAVS: number[] = [];
const EMPTY_SETTINGS: SiteSettings = {};
const EMPTY_GALLERY: GallerySettings = {};
const EMPTY_AI: AiArchiveItem[] = [];

const cache = new Map<string, { raw: string | null; value: unknown }>();

function emitStorageChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }
}

function readCachedStorage<T>(key: string, fallback: T, isSession = false): T {
  if (typeof window === "undefined") return fallback;
  try {
    const store = isSession ? window.sessionStorage : window.localStorage;
    const raw = store.getItem(key);
    const cacheKey = `${isSession ? "s:" : "l:"}${key}`;
    const entry = cache.get(cacheKey);
    if (entry && entry.raw === raw) {
      return entry.value as T;
    }
    const parsed = raw ? (JSON.parse(raw) as T) : fallback;
    const value = parsed ?? fallback;
    cache.set(cacheKey, { raw, value });
    return value;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(
  key: string,
  value: T,
  isSession = false,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const store = isSession ? window.sessionStorage : window.localStorage;
    const raw = JSON.stringify(value);
    store.setItem(key, raw);
    const cacheKey = `${isSession ? "s:" : "l:"}${key}`;
    cache.set(cacheKey, { raw, value });
    emitStorageChange();
    return true;
  } catch {
    return false;
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(STORAGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORAGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useMenuItems(): MenuItem[] {
  return useSyncExternalStore(
    subscribe,
    () => readCachedStorage<MenuItem[]>("sb_m", INITIAL_MENU),
    () => INITIAL_MENU,
  );
}

export function saveMenuItems(items: MenuItem[]): boolean {
  return writeStorage("sb_m", items);
}

export function useFavoriteIds(): number[] {
  return useSyncExternalStore(
    subscribe,
    () => readCachedStorage<number[]>("sb_f", EMPTY_FAVS),
    () => EMPTY_FAVS,
  );
}

export function toggleFavoriteId(id: number): boolean {
  const current = readCachedStorage<number[]>("sb_f", EMPTY_FAVS);
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  writeStorage("sb_f", next);
  return !exists;
}

export function useSiteSettings(): SiteSettings {
  return useSyncExternalStore(
    subscribe,
    () => readCachedStorage<SiteSettings>("sb_s", EMPTY_SETTINGS),
    () => EMPTY_SETTINGS,
  );
}

export function saveSiteSettings(settings: SiteSettings): boolean {
  return writeStorage("sb_s", settings);
}

export function useGallerySettings(): GallerySettings {
  return useSyncExternalStore(
    subscribe,
    () => readCachedStorage<GallerySettings>("sb_g", EMPTY_GALLERY),
    () => EMPTY_GALLERY,
  );
}

export function updateGallerySetting(key: string, value: string | number) {
  const current = readCachedStorage<GallerySettings>("sb_g", EMPTY_GALLERY);
  writeStorage("sb_g", { ...current, [key]: value });
}

export function useAiArchive(): AiArchiveItem[] {
  return useSyncExternalStore(
    subscribe,
    () => readCachedStorage<AiArchiveItem[]>("sb_ai", EMPTY_AI),
    () => EMPTY_AI,
  );
}

export function prependAiArchive(item: AiArchiveItem) {
  const current = readCachedStorage<AiArchiveItem[]>("sb_ai", EMPTY_AI);
  writeStorage("sb_ai", [item, ...current]);
}

export function useActivityLogs(): string[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      const stored = readCachedStorage<string[]>("sb_log", []);
      const combined = stored.concat(DEFAULT_LOGS).slice(0, 5);
      const cacheKey = "computed:sb_log";
      const serialized = JSON.stringify(combined);
      const cached = cache.get(cacheKey);
      if (cached && cached.raw === serialized) {
        return cached.value as string[];
      }
      cache.set(cacheKey, { raw: serialized, value: combined });
      return combined;
    },
    () => DEFAULT_LOGS,
  );
}

export function prependActivityLog(message: string) {
  const current = readCachedStorage<string[]>("sb_log", []);
  writeStorage("sb_log", [message, ...current].slice(0, 5));
}

export function useAdminSession(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (typeof window === "undefined") return false;
      try {
        return Boolean(window.sessionStorage.getItem("adm"));
      } catch {
        return false;
      }
    },
    () => false,
  );
}

export function setAdminSession(active: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (active) {
      window.sessionStorage.setItem("adm", "1");
    } else {
      window.sessionStorage.removeItem("adm");
    }
    emitStorageChange();
  } catch {
    // Ignore storage errors
  }
}
