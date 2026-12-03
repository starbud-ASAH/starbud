"use client";

import { useSyncExternalStore } from "react";
import {
  CATEGORIES,
  DEFAULT_LOGS,
  DEFAULT_PROMO,
  INITIAL_MENU,
  type MenuItem,
  type PromoBeranda,
  type SiteSettings,
} from "@/lib/data";
import { loadActivityLogs } from "@/lib/repositories/activity";
import { loadAiArchive, type AiArchiveRow } from "@/lib/repositories/ai";
import {
  loadHeroSlides,
  loadPromo,
  type HeroSlideRecord,
} from "@/lib/repositories/content";
import { loadFaq, type FaqItem } from "@/lib/repositories/faq";
import { loadFavorites } from "@/lib/repositories/favorites";
import { loadGallery, type GalleryRecord } from "@/lib/repositories/gallery";
import { loadMenu } from "@/lib/repositories/menu";
import {
  loadSiteSettings,
  loadStorySteps,
  type StoryStepRecord,
} from "@/lib/repositories/settings";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type AiArchiveItem = AiArchiveRow;

export interface AppState {
  menu: MenuItem[];
  categories: string[];
  favorites: number[];
  settings: SiteSettings;
  gallery: GalleryRecord[];
  faq: FaqItem[];
  ai: AiArchiveItem[];
  logs: string[];
  promo: PromoBeranda;
  heroSlides: HeroSlideRecord[];
  storySteps: StoryStepRecord[];
}

export const CACHE_KEYS = {
  menu: "sb_m",
  favorites: "sb_f",
  settings: "sb_s",
  gallery: "sb_g",
  faq: "sb_faq",
  ai: "sb_ai",
  logs: "sb_log",
  visitor: "sb_v",
  promo: "sb_promo",
  heroSlides: "sb_hero_slides",
  categories: "sb_categories",
  storySteps: "sb_story_steps",
} as const;

export const DEFAULT_CATEGORIES: string[] = [...CATEGORIES];

const EMPTY_FAVS: number[] = [];
const EMPTY_SETTINGS: SiteSettings = {};
const EMPTY_GALLERY: GalleryRecord[] = [];
const EMPTY_FAQ: FaqItem[] = [];
const EMPTY_AI: AiArchiveItem[] = [];
const EMPTY_HERO_SLIDES: HeroSlideRecord[] = [];
const EMPTY_STORY_STEPS: StoryStepRecord[] = [];

let customLogs: string[] = [];

export const state: AppState = {
  menu: INITIAL_MENU,
  categories: DEFAULT_CATEGORIES,
  favorites: EMPTY_FAVS,
  settings: EMPTY_SETTINGS,
  gallery: EMPTY_GALLERY,
  faq: EMPTY_FAQ,
  ai: EMPTY_AI,
  logs: DEFAULT_LOGS,
  promo: DEFAULT_PROMO,
  heroSlides: EMPTY_HERO_SLIDES,
  storySteps: EMPTY_STORY_STEPS,
};

const listeners = new Set<() => void>();
let started = false;

export function emit() {
  for (const listener of listeners) listener();
}

export function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  listeners.add(callback);
  start();
  return () => {
    listeners.delete(callback);
  };
}

function combineLogs(entries: string[]): string[] {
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

export function writeCache(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode errors.
  }
}

export function visitorId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.localStorage.getItem(CACHE_KEYS.visitor);
    if (id) return id;
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
            const random = (Math.random() * 16) | 0;
            const value = char === "x" ? random : (random & 0x3) | 0x8;
            return value.toString(16);
          });
    window.localStorage.setItem(CACHE_KEYS.visitor, id);
    return id;
  } catch {
    return null;
  }
}

function hydrateFromCache() {
  const menu = readCache<MenuItem[] | null>(CACHE_KEYS.menu, null);
  if (Array.isArray(menu) && menu.length) state.menu = menu;

  const categories = readCache<string[] | null>(CACHE_KEYS.categories, null);
  if (Array.isArray(categories) && categories.length) {
    state.categories = categories;
  }

  const favorites = readCache<number[] | null>(CACHE_KEYS.favorites, null);
  if (Array.isArray(favorites)) state.favorites = favorites;

  const settings = readCache<SiteSettings | null>(CACHE_KEYS.settings, null);
  if (settings && typeof settings === "object") state.settings = settings;

  const gallery = readCache<GalleryRecord[] | null>(CACHE_KEYS.gallery, null);
  if (Array.isArray(gallery)) state.gallery = gallery;

  const faq = readCache<FaqItem[] | null>(CACHE_KEYS.faq, null);
  if (Array.isArray(faq)) state.faq = faq;

  const ai = readCache<AiArchiveItem[] | null>(CACHE_KEYS.ai, null);
  if (Array.isArray(ai)) state.ai = ai;

  const promo = readCache<PromoBeranda | null>(CACHE_KEYS.promo, null);
  if (promo && typeof promo === "object") state.promo = promo;

  const heroSlides = readCache<HeroSlideRecord[] | null>(
    CACHE_KEYS.heroSlides,
    null,
  );
  if (Array.isArray(heroSlides)) state.heroSlides = heroSlides;

  const storySteps = readCache<StoryStepRecord[] | null>(
    CACHE_KEYS.storySteps,
    null,
  );
  if (Array.isArray(storySteps)) state.storySteps = storySteps;

  customLogs = readCache<string[]>(CACHE_KEYS.logs, []);
  state.logs = combineLogs(customLogs);
}

export function pruneFavorites() {
  const menuIds = new Set(state.menu.map((item) => item.id));
  const next = state.favorites.filter((id) => menuIds.has(id));
  if (next.length === state.favorites.length) return;
  state.favorites = next;
  writeCache(CACHE_KEYS.favorites, next);
}

export function getActivityLogs(): string[] {
  return customLogs;
}

export function setActivityLogs(entries: string[]) {
  customLogs = entries.slice(0, 5);
  state.logs = combineLogs(customLogs);
  writeCache(CACHE_KEYS.logs, customLogs);
  emit();
}

function start() {
  if (started) return;
  started = true;
  hydrateFromCache();
  emit();
  void bootstrap();
}

async function bootstrap() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const favoritesVisitor = visitorId();

  await Promise.all([
    loadMenu(supabase).then((result) => {
      state.menu = result.items;
      state.categories = result.categories.length
        ? result.categories
        : DEFAULT_CATEGORIES;
      writeCache(CACHE_KEYS.menu, result.items);
      writeCache(CACHE_KEYS.categories, state.categories);
      pruneFavorites();
      emit();
    }),
    loadSiteSettings(supabase).then((settings) => {
      state.settings = settings;
      writeCache(CACHE_KEYS.settings, settings);
      emit();
    }),
    loadGallery(supabase).then((gallery) => {
      state.gallery = gallery;
      writeCache(CACHE_KEYS.gallery, gallery);
      emit();
    }),
    loadFaq(supabase).then((faq) => {
      state.faq = faq;
      writeCache(CACHE_KEYS.faq, faq);
      emit();
    }),
    loadAiArchive(supabase).then((ai) => {
      state.ai = ai;
      writeCache(CACHE_KEYS.ai, ai);
      emit();
    }),
    loadActivityLogs(supabase).then((logs) => {
      setActivityLogs(logs);
    }),
    loadPromo(supabase)
      .then((promo) => {
        state.promo = promo;
        writeCache(CACHE_KEYS.promo, promo);
        emit();
      })
      .catch((error: unknown) => {
        console.error("[supabase] gagal memuat promo:", error);
      }),
    loadHeroSlides(supabase)
      .then((slides) => {
        state.heroSlides = slides;
        writeCache(CACHE_KEYS.heroSlides, slides);
        emit();
      })
      .catch((error: unknown) => {
        console.error("[supabase] gagal memuat slide hero:", error);
      }),
    loadStorySteps(supabase)
      .then((steps) => {
        state.storySteps = steps;
        writeCache(CACHE_KEYS.storySteps, steps);
        emit();
      })
      .catch((error: unknown) => {
        console.error("[supabase] gagal memuat langkah cerita:", error);
      }),
    favoritesVisitor
      ? loadFavorites(supabase, favoritesVisitor).then((favorites) => {
          state.favorites = favorites;
          writeCache(CACHE_KEYS.favorites, favorites);
          emit();
        })
      : Promise.resolve(),
  ]);
}

export function useStore<T>(
  selector: (snapshot: AppState) => T,
  serverSnapshot: T,
) {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => serverSnapshot,
  );
}
