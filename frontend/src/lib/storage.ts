"use client";

import { useSyncExternalStore } from "react";
import {
  CATEGORIES,
  DEFAULT_LOGS,
  DEFAULT_PROMO,
  INITIAL_MENU,
  normalizeMenuVariants,
  type MenuItem,
  type PromoBeranda,
  type SiteSettings,
} from "./data";
import {
  addFavoriteItem,
  createAiArchiveItem,
  createGalleryItemApi,
  deleteAiArchiveItem,
  deleteGalleryItemApi,
  fetchAdminBootstrap,
  fetchAiArchive,
  fetchBootstrap,
  fetchFavorites,
  fetchGalleryItems,
  fetchHeroSlides,
  fetchMenuData,
  fetchPromoData,
  fetchSiteSettings,
  fetchStorySteps,
  removeFavoriteItem,
  saveHeroSlidesData,
  saveMenuData,
  savePromoData,
  saveSiteSettings as saveSiteSettingsApi,
  saveStoryStepsData,
  updateGalleryItemApi,
} from "./api/client";
import { imageFileToPublicUrl } from "./supabaseStorage";
import type {
  GalleryRecord,
  HeroSlideRecord,
  StoryStepRecord,
} from "./types/content";

export interface AiArchiveItem {
  id: string;
  h: string;
  c: string;
  t: string;
  f: string;
}

export type { GalleryRecord, HeroSlideRecord, PromoBeranda, StoryStepRecord };

interface AppState {
  menu: MenuItem[];
  menuLoadStatus: "loading" | "ready" | "error";
  categories: string[];
  favorites: number[];
  settings: SiteSettings;
  gallery: GalleryRecord[];
  ai: AiArchiveItem[];
  logs: string[];
  promo: PromoBeranda;
  heroSlides: HeroSlideRecord[];
  storySteps: StoryStepRecord[];
}

const CACHE_KEYS = {
  menu: "sb_m",
  favorites: "sb_f",
  settings: "sb_s",
  gallery: "sb_g",
  ai: "sb_ai",
  logs: "sb_log",
  visitor: "sb_v",
  promo: "sb_promo",
  heroSlides: "sb_hero_slides",
  categories: "sb_categories",
  storySteps: "sb_story_steps",
} as const;

const EMPTY_FAVS: number[] = [];
const EMPTY_SETTINGS: SiteSettings = {};
const EMPTY_GALLERY: GalleryRecord[] = [];
const EMPTY_AI: AiArchiveItem[] = [];
const EMPTY_HERO_SLIDES: HeroSlideRecord[] = [];
const EMPTY_STORY_STEPS: StoryStepRecord[] = [];
const EMPTY_LOGS: string[] = [];
const DEFAULT_CATEGORIES: string[] = [...CATEGORIES];

let customLogs: string[] = [];

const state: AppState = {
  menu: INITIAL_MENU,
  menuLoadStatus: "loading",
  categories: DEFAULT_CATEGORIES,
  favorites: EMPTY_FAVS,
  settings: EMPTY_SETTINGS,
  gallery: EMPTY_GALLERY,
  ai: EMPTY_AI,
  logs: DEFAULT_LOGS,
  promo: DEFAULT_PROMO,
  heroSlides: EMPTY_HERO_SLIDES,
  storySteps: EMPTY_STORY_STEPS,
};

function normalizeMenuItems(items: MenuItem[]): MenuItem[] {
  return items.map((item) => ({
    ...item,
    variants: normalizeMenuVariants(item.variants, item.p),
  }));
}

const listeners = new Set<() => void>();
let started = false;

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  listeners.add(callback);
  start();
  return () => listeners.delete(callback);
}

function combineLogs(entries: string[]) {
  return entries.slice(0, 5);
}

function readCache<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeCache(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function visitorId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.localStorage.getItem(CACHE_KEYS.visitor);
    if (id) return id;
    id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
    window.localStorage.setItem(CACHE_KEYS.visitor, id);
    return id;
  } catch {
    return null;
  }
}

function hydrateFromCache() {
  const menu = readCache<MenuItem[] | null>(CACHE_KEYS.menu, null);
  if (Array.isArray(menu) && menu.length) {
    state.menu = normalizeMenuItems(menu);
  }
  const categories = readCache<string[] | null>(CACHE_KEYS.categories, null);
  if (Array.isArray(categories) && categories.length) state.categories = categories;
  const favorites = readCache<number[] | null>(CACHE_KEYS.favorites, null);
  if (Array.isArray(favorites)) state.favorites = favorites;
  const settings = readCache<SiteSettings | null>(CACHE_KEYS.settings, null);
  if (settings && typeof settings === "object") state.settings = settings;
  const gallery = readCache<GalleryRecord[] | null>(CACHE_KEYS.gallery, null);
  if (Array.isArray(gallery)) state.gallery = gallery;
  const ai = readCache<AiArchiveItem[] | null>(CACHE_KEYS.ai, null);
  if (Array.isArray(ai)) state.ai = ai;
  const promo = readCache<PromoBeranda | null>(CACHE_KEYS.promo, null);
  if (promo && typeof promo === "object") state.promo = promo;
  const heroSlides = readCache<HeroSlideRecord[] | null>(CACHE_KEYS.heroSlides, null);
  if (Array.isArray(heroSlides)) state.heroSlides = heroSlides;
  const storySteps = readCache<StoryStepRecord[] | null>(CACHE_KEYS.storySteps, null);
  if (Array.isArray(storySteps)) state.storySteps = storySteps;
  customLogs = readCache<string[]>(CACHE_KEYS.logs, []);
  state.logs = combineLogs(customLogs);
}

function pruneFavorites() {
  const menuIds = new Set(state.menu.map((item) => item.id));
  const next = state.favorites.filter((id) => menuIds.has(id));
  if (next.length === state.favorites.length) return;
  state.favorites = next;
  writeCache(CACHE_KEYS.favorites, next);
}

function syncMenuFromStorage(event: StorageEvent) {
  if (event.key !== CACHE_KEYS.menu || !event.newValue) return;

  try {
    const menu: unknown = JSON.parse(event.newValue);
    if (!Array.isArray(menu)) {
      throw new Error("Format cache menu tidak valid.");
    }

    state.menu = normalizeMenuItems(menu as MenuItem[]);
    state.menuLoadStatus = "ready";
    pruneFavorites();
    emit();
  } catch (error) {
    console.error("[storage] gagal menyinkronkan menu antar tab:", error);
  }
}

function syncGalleryFromStorage(event: StorageEvent) {
  if (event.key !== CACHE_KEYS.gallery || !event.newValue) return;

  try {
    const gallery: unknown = JSON.parse(event.newValue);
    if (!Array.isArray(gallery)) {
      throw new Error("Format cache galeri tidak valid.");
    }

    state.gallery = gallery as GalleryRecord[];
    emit();
  } catch (error) {
    console.error("[storage] gagal menyinkronkan galeri antar tab:", error);
  }
}

function start() {
  if (started) return;
  started = true;
  window.addEventListener("storage", syncMenuFromStorage);
  window.addEventListener("storage", syncGalleryFromStorage);
  hydrateFromCache();
  emit();
  void bootstrap();
}

async function bootstrap() {
  const vId = visitorId();
  let menuLoaded = false;
  try {
    const data = await fetchBootstrap(vId ?? undefined);
    const menu = Array.isArray(data.menu)
      ? normalizeMenuItems(data.menu as MenuItem[])
      : state.menu;
    menuLoaded = Array.isArray(data.menu);
    const categories = Array.isArray(data.categories) && data.categories.length ? (data.categories as string[]) : state.categories;
    state.menu = menu;
    state.categories = categories;
    state.settings = (data.settings as SiteSettings) ?? state.settings;
    state.gallery = Array.isArray(data.gallery) ? (data.gallery as GalleryRecord[]) : state.gallery;
    state.promo = (data.promo as PromoBeranda) ?? state.promo;
    state.heroSlides = Array.isArray(data.heroSlides) ? (data.heroSlides as HeroSlideRecord[]) : state.heroSlides;
    state.storySteps = Array.isArray(data.storySteps) ? (data.storySteps as StoryStepRecord[]) : state.storySteps;
    state.favorites = Array.isArray(data.favorites) ? (data.favorites as number[]) : state.favorites;
    writeCache(CACHE_KEYS.menu, state.menu);
    writeCache(CACHE_KEYS.categories, state.categories);
    writeCache(CACHE_KEYS.settings, state.settings);
    writeCache(CACHE_KEYS.gallery, state.gallery);
    writeCache(CACHE_KEYS.promo, state.promo);
    writeCache(CACHE_KEYS.heroSlides, state.heroSlides);
    writeCache(CACHE_KEYS.storySteps, state.storySteps);
    writeCache(CACHE_KEYS.favorites, state.favorites);
    pruneFavorites();
  } catch (error) {
    console.error("[api] gagal memuat bootstrap:", error);
    try {
      const menuData = await fetchMenuData();
      state.menu = normalizeMenuItems(menuData.items);
      state.categories = menuData.categories.length ? menuData.categories : DEFAULT_CATEGORIES;
      menuLoaded = true;
      writeCache(CACHE_KEYS.menu, state.menu);
      writeCache(CACHE_KEYS.categories, state.categories);
      pruneFavorites();
    } catch (error) {
      console.error("[api] gagal memuat menu:", error);
    }
    try {
      const settingsData = await fetchSiteSettings();
      state.settings = settingsData.settings;
      writeCache(CACHE_KEYS.settings, state.settings);
    } catch {}
    try {
      const galleryData = await fetchGalleryItems();
      state.gallery = galleryData.items as GalleryRecord[];
      writeCache(CACHE_KEYS.gallery, state.gallery);
    } catch {}
    try {
      const promoData = await fetchPromoData();
      state.promo = promoData.promo as unknown as PromoBeranda;
      writeCache(CACHE_KEYS.promo, state.promo);
    } catch {}
    try {
      const heroData = await fetchHeroSlides();
      state.heroSlides = heroData.items as HeroSlideRecord[];
      writeCache(CACHE_KEYS.heroSlides, state.heroSlides);
    } catch {}
    try {
      const storyData = await fetchStorySteps();
      state.storySteps = storyData.items as StoryStepRecord[];
      writeCache(CACHE_KEYS.storySteps, state.storySteps);
    } catch {}
    if (vId) {
      try {
        const fav = await fetchFavorites(vId);
        state.favorites = fav.favorites;
        writeCache(CACHE_KEYS.favorites, state.favorites);
      } catch {}
    }
  }
  state.menuLoadStatus = menuLoaded ? "ready" : "error";
  emit();
}

function normalizeAiArchive(value: unknown): AiArchiveItem[] | null {
  if (!Array.isArray(value)) return null;
  return value.map((entry) => {
    const row = entry as Partial<AiArchiveItem>;
    return {
      id: String(row.id ?? ""),
      h: String(row.h ?? ""),
      c: String(row.c ?? ""),
      t: String(row.t ?? ""),
      f: String(row.f ?? ""),
    };
  });
}

export async function syncAdminData(): Promise<void> {
  try {
    const data = await fetchAdminBootstrap();
    const ai = normalizeAiArchive(data.ai);
    if (ai) {
      state.ai = ai;
      writeCache(CACHE_KEYS.ai, state.ai);
    }
    if (Array.isArray(data.logs)) {
      customLogs = data.logs as string[];
      state.logs = combineLogs(customLogs);
      writeCache(CACHE_KEYS.logs, customLogs);
    }
    emit();
  } catch {
    /* data khusus admin dimuat ulang saat halaman dibuka */
  }
}

export async function refreshAiArchive(): Promise<void> {
  const items = normalizeAiArchive(await fetchAiArchive());
  if (!items) return;
  state.ai = items;
  writeCache(CACHE_KEYS.ai, state.ai);
  emit();
}

function useStore<T>(selector: (snapshot: AppState) => T, serverSnapshot: T) {
  return useSyncExternalStore(subscribe, () => selector(state), () => serverSnapshot);
}

export function useMenuItems(): MenuItem[] { return useStore((s) => s.menu, INITIAL_MENU); }
export function useMenuLoadStatus(): AppState["menuLoadStatus"] {
  return useStore((s) => s.menuLoadStatus, "loading");
}
export function useMenuCategories(): string[] { return useStore((s) => s.categories, DEFAULT_CATEGORIES); }

export async function saveMenuItems(items: MenuItem[]): Promise<boolean> {
  const previous = state.menu;
  const previousFavorites = state.favorites;
  const ids = new Set(items.map((item) => item.id));
  state.menu = items;
  state.favorites = state.favorites.filter((id) => ids.has(id));
  writeCache(CACHE_KEYS.menu, items);
  writeCache(CACHE_KEYS.favorites, state.favorites);
  emit();
  try {
    const saved = await saveMenuData(items);
    state.menu = normalizeMenuItems(saved.items as MenuItem[]);
    state.menuLoadStatus = "ready";
    state.categories = saved.categories.length ? saved.categories : DEFAULT_CATEGORIES;
    writeCache(CACHE_KEYS.menu, state.menu);
    writeCache(CACHE_KEYS.categories, state.categories);
    pruneFavorites();
    emit();
    return true;
  } catch (error) {
    state.menu = previous;
    state.favorites = previousFavorites;
    writeCache(CACHE_KEYS.menu, previous);
    writeCache(CACHE_KEYS.favorites, previousFavorites);
    emit();
    console.error("[api] gagal menyimpan menu:", error);
    return false;
  }
}

export function useFavoriteIds(): number[] { return useStore((s) => s.favorites, EMPTY_FAVS); }

export function toggleFavoriteId(id: number): boolean {
  const exists = state.favorites.includes(id);
  const next = exists ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
  state.favorites = next;
  writeCache(CACHE_KEYS.favorites, next);
  emit();
  const vId = visitorId();
  if (vId) {
    if (exists) void removeFavoriteItem(vId, id).catch(() => {});
    else void addFavoriteItem(vId, id).catch(() => {});
  }
  return !exists;
}

export function useSiteSettings(): SiteSettings { return useStore((s) => s.settings, EMPTY_SETTINGS); }

export async function saveSiteSettings(settings: SiteSettings): Promise<boolean> {
  const previous = state.settings;
  state.settings = settings;
  writeCache(CACHE_KEYS.settings, settings);
  emit();
  try {
    await saveSiteSettingsApi(settings);
    return true;
  } catch (error) {
    state.settings = previous;
    writeCache(CACHE_KEYS.settings, previous);
    emit();
    console.error("[api] gagal menyimpan pengaturan:", error);
    return false;
  }
}

export function useGalleryItems(): GalleryRecord[] { return useStore((s) => s.gallery, EMPTY_GALLERY); }

export async function addGalleryImage(file: File, title: string): Promise<boolean> {
  const src = await imageFileToPublicUrl(file, "galeri");
  try {
    const data = await createGalleryItemApi({ src, title });
    state.gallery = data.items as GalleryRecord[];
    writeCache(CACHE_KEYS.gallery, state.gallery);
    emit();
    return true;
  } catch (error) {
    console.error("[api] gagal menambah galeri:", error);
    return false;
  }
}

export async function updateGalleryItemById(
  id: number,
  patch: { title?: string; aktif?: boolean; src?: string; time?: string; aspect?: string; rotate?: string },
): Promise<boolean> {
  const previous = state.gallery;
  state.gallery = state.gallery.map((item) =>
    item.id === id ? { ...item, ...patch } : item,
  );
  writeCache(CACHE_KEYS.gallery, state.gallery);
  emit();
  try {
    await updateGalleryItemApi(id, patch);
    return true;
  } catch (error) {
    state.gallery = previous;
    writeCache(CACHE_KEYS.gallery, previous);
    emit();
    console.error("[api] gagal update galeri:", error);
    return false;
  }
}

export async function deleteGalleryItemById(id: number): Promise<boolean> {
  const previous = state.gallery;
  state.gallery = state.gallery.filter((item) => item.id !== id);
  writeCache(CACHE_KEYS.gallery, state.gallery);
  emit();
  try {
    await deleteGalleryItemApi(id);
    return true;
  } catch (error) {
    state.gallery = previous;
    writeCache(CACHE_KEYS.gallery, previous);
    emit();
    console.error("[api] gagal hapus galeri:", error);
    return false;
  }
}

export function usePromo(): PromoBeranda { return useStore((s) => s.promo, DEFAULT_PROMO); }

export async function savePromoBeranda(promo: PromoBeranda): Promise<boolean> {
  const previous = state.promo;
  state.promo = promo;
  writeCache(CACHE_KEYS.promo, promo);
  emit();
  try {
    await savePromoData(promo as unknown as Record<string, unknown>);
    return true;
  } catch (error) {
    state.promo = previous;
    writeCache(CACHE_KEYS.promo, previous);
    emit();
    console.error("[api] gagal simpan promo:", error);
    return false;
  }
}

export function useHeroSlides(): HeroSlideRecord[] { return useStore((s) => s.heroSlides, EMPTY_HERO_SLIDES); }

export async function saveHeroSlides(slides: HeroSlideRecord[]): Promise<boolean> {
  const previous = state.heroSlides;
  state.heroSlides = slides;
  writeCache(CACHE_KEYS.heroSlides, slides);
  emit();
  try {
    const payload = slides.map(({ id, ...slide }) =>
      id < 0 ? slide : { id, ...slide },
    );
    const saved = await saveHeroSlidesData(payload);
    state.heroSlides = saved.items as HeroSlideRecord[];
    writeCache(CACHE_KEYS.heroSlides, state.heroSlides);
    emit();
    return true;
  } catch (error) {
    state.heroSlides = previous;
    writeCache(CACHE_KEYS.heroSlides, previous);
    emit();
    console.error("[api] gagal simpan hero slides:", error);
    return false;
  }
}

export function useStorySteps(): StoryStepRecord[] { return useStore((s) => s.storySteps, EMPTY_STORY_STEPS); }

export async function saveStorySteps(steps: StoryStepRecord[]): Promise<boolean> {
  const previous = state.storySteps;
  state.storySteps = steps;
  writeCache(CACHE_KEYS.storySteps, steps);
  emit();
  try {
    const payload = steps.map(({ id, ...step }) =>
      id < 0 ? step : { id, ...step },
    );
    const saved = await saveStoryStepsData(payload);
    state.storySteps = saved.items as StoryStepRecord[];
    writeCache(CACHE_KEYS.storySteps, state.storySteps);
    emit();
    return true;
  } catch (error) {
    state.storySteps = previous;
    writeCache(CACHE_KEYS.storySteps, previous);
    emit();
    console.error("[api] gagal simpan story steps:", error);
    return false;
  }
}

export function useAiArchive(): AiArchiveItem[] { return useStore((s) => s.ai, EMPTY_AI); }

export async function prependAiArchive(item: AiArchiveDraft): Promise<void> {
  const saved = await createAiArchiveItem(item);
  const next: AiArchiveItem = {
    id: String(saved.id),
    h: saved.h,
    c: saved.c,
    t: saved.t,
    f: saved.f,
  };
  state.ai = [next, ...state.ai.filter((entry) => entry.id !== next.id)];
  writeCache(CACHE_KEYS.ai, state.ai);
  emit();
}

export async function removeAiArchive(id: string): Promise<void> {
  await deleteAiArchiveItem(id);
  const next = state.ai.filter((entry) => entry.id !== id);
  state.ai = next;
  writeCache(CACHE_KEYS.ai, next);
  emit();
}

export function useActivityLogs(): string[] { return useStore((s) => s.logs, EMPTY_LOGS); }

export function prependActivityLog(message: string) {
  customLogs = [message, ...customLogs].slice(0, 5);
  state.logs = combineLogs(customLogs);
  writeCache(CACHE_KEYS.logs, customLogs);
  emit();
}

const ADMIN_HINT_KEY = "adm_hint";

export function hasAdminSessionHint(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const expiresAt = Number(window.localStorage.getItem(ADMIN_HINT_KEY));
    return Number.isFinite(expiresAt) && expiresAt > Date.now();
  } catch {
    return false;
  }
}

export function useAdminSession(): boolean {
  return useSyncExternalStore(subscribe, () => {
    if (typeof window === "undefined") return false;
    try {
      return Boolean(window.sessionStorage.getItem("adm") || window.sessionStorage.getItem("adm_token"));
    } catch {
      return false;
    }
  }, () => false);
}

export function setAdminSession(active: boolean, expiresAt?: number) {
  if (typeof window === "undefined") return;
  try {
    if (active) {
      window.sessionStorage.setItem("adm", "1");
      window.localStorage.setItem(
        ADMIN_HINT_KEY,
        String(expiresAt ?? Date.now() + 8 * 60 * 60 * 1000),
      );
    } else {
      window.sessionStorage.removeItem("adm");
      window.sessionStorage.removeItem("adm_token");
      window.localStorage.removeItem(ADMIN_HINT_KEY);
      window.localStorage.removeItem(CACHE_KEYS.ai);
      window.localStorage.removeItem(CACHE_KEYS.logs);
      state.ai = EMPTY_AI;
      customLogs = [];
      state.logs = combineLogs(customLogs);
    }
    emit();
  } catch {}
}

export type AiArchiveDraft = { h: string; c: string; t: string; f: string };
