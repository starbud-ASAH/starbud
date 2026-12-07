"use client";

import { useSyncExternalStore } from "react";
import {
  CATEGORIES,
  DEFAULT_LOGS,
  DEFAULT_PROMO,
  DEFAULT_SITE_SETTINGS,
  INITIAL_MENU,
  type MenuItem,
  type PromoBeranda,
  type SiteSettings,
} from "./data";
import {
  loadHeroSlides,
  loadPromo,
  saveHeroSlides,
  savePromo,
  type HeroSlideRecord,
} from "./repositories/content";
import {
  createGalleryItem,
  deleteGalleryItem,
  loadGallery,
  updateGalleryItem,
  type GalleryRecord,
} from "./repositories/gallery";
import { loadMenu, persistMenu } from "./repositories/menu";
import { loadActivityLogs, persistActivityLog } from "./repositories/activity";
import {
  deleteAiArchive as deleteAiArchiveFromSupabase,
  loadAiArchive,
  persistAiArchive,
  type AiArchiveDraft,
  type AiArchiveRow,
} from "./repositories/ai";
import { addFavorite, loadFavorites, removeFavorite } from "./repositories/favorites";
import {
  createLocationFacility as createLocationFacilityInSupabase,
  deleteLocationFacility as deleteLocationFacilityInSupabase,
  loadLocationAdminData as loadLocationAdminDataFromSupabase,
  loadSiteSettings,
  loadStorySteps,
  persistLocationFacilityName,
  persistLocationHours,
  persistLocationInfo,
  persistSiteSettings,
  persistStorySteps,
  type LocationFacilityRecord,
  type LocationHoursRecord,
  type LocationInfoPatch,
  type StoryStepRecord,
} from "./repositories/settings";
import { getSupabaseBrowserClient } from "./supabase/client";
import { imageFileToPublicUrl } from "./supabaseStorage";

export interface AiArchiveItem extends AiArchiveDraft {
  id: string;
  rowId?: number;
}

export type { HeroSlideRecord, PromoBeranda, StoryStepRecord };
export type {
  LocationFacilityRecord,
  LocationHoursRecord,
  LocationInfoPatch,
};

interface AppState {
  menu: MenuItem[];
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

const listeners = new Set<() => void>();
let started = false;

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(callback: () => void) {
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

function writeCache(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode errors.
  }
}

function visitorId(): string | null {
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

  const ai = readCache<Array<Partial<AiArchiveItem>> | null>(
    CACHE_KEYS.ai,
    null,
  );
  if (Array.isArray(ai)) {
    state.ai = ai.map((item, index) => ({
      id:
        typeof item.id === "string"
          ? item.id
          : `legacy-${index}-${Date.now()}`,
      rowId: typeof item.rowId === "number" ? item.rowId : undefined,
      h: item.h ?? "",
      c: item.c ?? "",
      t: item.t ?? "",
      f: item.f ?? "",
    }));
  }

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

function pruneFavorites() {
  const menuIds = new Set(state.menu.map((item) => item.id));
  const next = state.favorites.filter((id) => menuIds.has(id));
  if (next.length === state.favorites.length) return;
  state.favorites = next;
  writeCache(CACHE_KEYS.favorites, next);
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
    loadAiArchive(supabase).then((ai) => {
      state.ai = ai.map(({ id, ...item }) => ({
        ...item,
        id: `db-${id}`,
        rowId: id,
      }));
      writeCache(CACHE_KEYS.ai, state.ai);
      emit();
    }),
    loadActivityLogs(supabase).then((logs) => {
      customLogs = logs;
      writeCache(CACHE_KEYS.logs, logs);
      state.logs = combineLogs(logs);
      emit();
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

function useStore<T>(selector: (snapshot: AppState) => T, serverSnapshot: T) {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => serverSnapshot,
  );
}

export function useMenuItems(): MenuItem[] {
  return useStore((snapshot) => snapshot.menu, INITIAL_MENU);
}

export function useMenuCategories(): string[] {
  return useStore((snapshot) => snapshot.categories, DEFAULT_CATEGORIES);
}

export async function saveMenuItems(items: MenuItem[]): Promise<boolean> {
  const previous = state.menu;
  const previousFavorites = state.favorites;
  const ids = new Set(items.map((item) => item.id));
  const favorites = state.favorites.filter((id) => ids.has(id));

  state.menu = items;
  state.favorites = favorites;
  writeCache(CACHE_KEYS.menu, items);
  writeCache(CACHE_KEYS.favorites, favorites);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return true;

  try {
    const savedItems = await persistMenu(supabase, previous, items);
    state.menu = savedItems;
    writeCache(CACHE_KEYS.menu, savedItems);
    pruneFavorites();
    emit();
    return true;
  } catch (error) {
    state.menu = previous;
    state.favorites = previousFavorites;
    writeCache(CACHE_KEYS.menu, previous);
    writeCache(CACHE_KEYS.favorites, previousFavorites);
    emit();
    console.error("[supabase] gagal menyimpan menu:", error);
    return false;
  }
}

export function useFavoriteIds(): number[] {
  return useStore((snapshot) => snapshot.favorites, EMPTY_FAVS);
}

export function toggleFavoriteId(id: number): boolean {
  const exists = state.favorites.includes(id);
  const next = exists
    ? state.favorites.filter((item) => item !== id)
    : [...state.favorites, id];

  state.favorites = next;
  writeCache(CACHE_KEYS.favorites, next);
  emit();

  const supabase = getSupabaseBrowserClient();
  const idVisitor = visitorId();
  if (supabase && idVisitor) {
    if (exists) {
      void removeFavorite(supabase, idVisitor, id);
    } else {
      void addFavorite(supabase, idVisitor, id);
    }
  }

  return !exists;
}

export function useSiteSettings(): SiteSettings {
  return useStore((snapshot) => snapshot.settings, EMPTY_SETTINGS);
}

function getLocalLocationHours(
  settings: SiteSettings,
): LocationHoursRecord[] {
  const groupedHours = [
    settings.l4 ?? DEFAULT_SITE_SETTINGS.l4,
    settings.l4 ?? DEFAULT_SITE_SETTINGS.l4,
    settings.l4 ?? DEFAULT_SITE_SETTINGS.l4,
    settings.l4 ?? DEFAULT_SITE_SETTINGS.l4,
    settings.l5 ?? DEFAULT_SITE_SETTINGS.l5,
    settings.l6 ?? DEFAULT_SITE_SETTINGS.l6,
    settings.l6 ?? DEFAULT_SITE_SETTINGS.l6,
  ];

  return groupedHours.map((range, hari) => {
    const matches = Array.from(range.matchAll(/(\d{1,2})[.:](\d{2})/g));
    const toTime = (
      hour: string | undefined,
      minute: string | undefined,
      fallback: string,
    ) =>
      hour && minute
        ? `${hour.padStart(2, "0")}:${minute}:00`
        : fallback;

    return {
      hari,
      buka: toTime(matches[0]?.[1], matches[0]?.[2], "06:00:00"),
      tutup: toTime(matches[1]?.[1], matches[1]?.[2], "17:00:00"),
      libur: false,
    };
  });
}

function getLocalLocationFacilities(
  settings: SiteSettings,
): LocationFacilityRecord[] {
  const names = (
    settings.l8 ??
    DEFAULT_SITE_SETTINGS.l8
  )
    .split("|")
    .map((name) => name.trim())
    .filter(Boolean);

  return names.map((nama, index) => ({
    id: -(index + 1),
    nama,
    deskripsi: null,
    urutan: index + 1,
    aktif: true,
  }));
}

export async function loadLocationAdminData(): Promise<{
  hours: LocationHoursRecord[];
  facilities: LocationFacilityRecord[];
}> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) return loadLocationAdminDataFromSupabase(supabase);

  return {
    hours: getLocalLocationHours(state.settings),
    facilities: getLocalLocationFacilities(state.settings),
  };
}

function updateSettingsCache(patch: SiteSettings) {
  state.settings = { ...state.settings, ...patch };
  writeCache(CACHE_KEYS.settings, state.settings);
  emit();
}

export async function saveLocationInfo(
  patch: LocationInfoPatch,
): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) await persistLocationInfo(supabase, patch);

  const settingsPatch: SiteSettings = {};
  if (patch.nama !== undefined) settingsPatch.g1 = patch.nama.trim();
  if (patch.alamat !== undefined) {
    settingsPatch.l1 = patch.alamat.trim();
    settingsPatch.h5 = patch.alamat.trim();
  }
  if (patch.patokan !== undefined) settingsPatch.l2 = patch.patokan.trim();
  if (patch.koordinat !== undefined) {
    settingsPatch.l3 = patch.koordinat.trim();
  }
  if (patch.mapsUrl !== undefined) settingsPatch.g7 = patch.mapsUrl.trim();
  if (patch.whatsapp !== undefined) settingsPatch.l7 = patch.whatsapp.trim();
  updateSettingsCache(settingsPatch);
}

function formatLocationHours(hour: LocationHoursRecord): string {
  if (hour.libur) return "Tutup";
  const open = hour.buka.slice(0, 5).replace(":", ".");
  const close = hour.tutup.slice(0, 5).replace(":", ".");
  return `${open} — ${close} WITA`;
}

function getLocalHoursGroup(
  hours: LocationHoursRecord[],
  days: number[],
): string {
  const group = days.map((day) => hours.find((hour) => hour.hari === day));
  const first = group[0];
  if (
    !first ||
    first.libur ||
    group.some(
      (hour) =>
        !hour ||
        hour.libur ||
        hour.buka !== first.buka ||
        hour.tutup !== first.tutup,
    )
  ) {
    throw new Error(
      "Penyimpanan lokal hanya mendukung jam yang sama per kelompok hari dan belum mendukung status tutup per hari.",
    );
  }
  return formatLocationHours(first);
}

export async function saveLocationHours(
  hours: LocationHoursRecord[],
): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  let summary: string;

  if (supabase) {
    summary = await persistLocationHours(supabase, hours);
  } else {
    const l4 = getLocalHoursGroup(hours, [0, 1, 2, 3]);
    const l5 = getLocalHoursGroup(hours, [4]);
    const l6 = getLocalHoursGroup(hours, [5, 6]);
    summary = l4 === l5 && l5 === l6 ? l4 : "Lihat jadwal harian";
  }

  const nextSettings: SiteSettings = {
    h4: summary,
    l4: formatLocationHours(hours.find((hour) => hour.hari === 0)!),
    l5: formatLocationHours(hours.find((hour) => hour.hari === 4)!),
    l6: formatLocationHours(hours.find((hour) => hour.hari === 5)!),
  };
  updateSettingsCache(nextSettings);
}

export async function saveLocationFacilityName(
  id: number,
  name: string,
): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Nama fasilitas tidak boleh kosong.");

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await persistLocationFacilityName(supabase, id, trimmed);
    return;
  }

  const names = getLocalLocationFacilities(state.settings).map(
    (facility) => facility.nama,
  );
  const index = -id - 1;
  if (index < 0 || index >= names.length) {
    throw new Error("Fasilitas lokal tidak ditemukan.");
  }
  names[index] = trimmed;
  syncLocationFacilityNames(names);
}

export async function addLocationFacility(
  name: string,
): Promise<LocationFacilityRecord> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Nama fasilitas tidak boleh kosong.");

  const supabase = getSupabaseBrowserClient();
  if (supabase) return createLocationFacilityInSupabase(supabase, trimmed);

  const facilities = getLocalLocationFacilities(state.settings);
  if (facilities.some((facility) => facility.nama.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("Fasilitas dengan nama tersebut sudah ada.");
  }
  syncLocationFacilityNames([
    ...facilities.map((facility) => facility.nama),
    trimmed,
  ]);
  return {
    id: -(facilities.length + 1),
    nama: trimmed,
    deskripsi: null,
    urutan: facilities.length + 1,
    aktif: true,
  };
}

export async function removeLocationFacility(id: number): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await deleteLocationFacilityInSupabase(supabase, id);
    return;
  }

  const names = getLocalLocationFacilities(state.settings).map(
    (facility) => facility.nama,
  );
  const index = -id - 1;
  if (index < 0 || index >= names.length) {
    throw new Error("Fasilitas lokal tidak ditemukan.");
  }
  names.splice(index, 1);
  syncLocationFacilityNames(names);
}

export function syncLocationFacilityNames(names: string[]) {
  updateSettingsCache({ l8: names.join("|") });
}

export function saveSiteSettings(settings: SiteSettings): boolean {
  const previous = state.settings;
  state.settings = settings;
  writeCache(CACHE_KEYS.settings, settings);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    void persistSiteSettings(supabase, settings, previous).catch(
      (error: unknown) => {
        console.error("[supabase] gagal menyimpan pengaturan:", error);
      },
    );
  }

  return true;
}

export function useGalleryItems(): GalleryRecord[] {
  return useStore((snapshot) => snapshot.gallery, EMPTY_GALLERY);
}

export async function addGalleryImage(
  file: File,
  title: string,
): Promise<boolean> {
  const src = await imageFileToPublicUrl(file, "galeri");
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    const next: GalleryRecord[] = [
      ...state.gallery,
      {
        id: -Date.now(),
        src,
        title,
        time: "",
        aspect: "4/3",
        rotate: "0deg",
        urutan: state.gallery.length + 1,
        aktif: true,
      },
    ];
    state.gallery = next;
    writeCache(CACHE_KEYS.gallery, next);
    emit();
    return true;
  }

  await createGalleryItem(supabase, src, title);
  state.gallery = await loadGallery(supabase);
  writeCache(CACHE_KEYS.gallery, state.gallery);
  emit();
  return true;
}

export function updateGalleryItemById(
  id: number,
  patch: {
    title?: string;
    aktif?: boolean;
    src?: string;
    time?: string;
    aspect?: string;
    rotate?: string;
  },
) {
  const next = state.gallery.map((item) =>
    item.id === id
      ? {
          ...item,
          ...(patch.title !== undefined ? { title: patch.title } : {}),
          ...(patch.aktif !== undefined ? { aktif: patch.aktif } : {}),
          ...(patch.src !== undefined ? { src: patch.src } : {}),
          ...(patch.time !== undefined ? { time: patch.time } : {}),
          ...(patch.aspect !== undefined ? { aspect: patch.aspect } : {}),
          ...(patch.rotate !== undefined ? { rotate: patch.rotate } : {}),
        }
      : item,
  );
  state.gallery = next;
  writeCache(CACHE_KEYS.gallery, next);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (supabase && id > 0) {
    void updateGalleryItem(supabase, id, patch);
  }
}

export function deleteGalleryItemById(id: number) {
  const next = state.gallery.filter((item) => item.id !== id);
  state.gallery = next;
  writeCache(CACHE_KEYS.gallery, next);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (supabase && id > 0) {
    void deleteGalleryItem(supabase, id);
  }
}

export function usePromo(): PromoBeranda {
  return useStore((snapshot) => snapshot.promo, DEFAULT_PROMO);
}

export async function savePromoBeranda(
  promo: PromoBeranda,
): Promise<boolean> {
  const previous = state.promo;
  state.promo = promo;
  writeCache(CACHE_KEYS.promo, promo);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return true;

  try {
    await savePromo(supabase, promo);
    return true;
  } catch (error) {
    state.promo = previous;
    writeCache(CACHE_KEYS.promo, previous);
    emit();
    console.error("[supabase] gagal menyimpan promo:", error);
    return false;
  }
}

export function useHeroSlides(): HeroSlideRecord[] {
  return useStore((snapshot) => snapshot.heroSlides, EMPTY_HERO_SLIDES);
}

export async function saveHeroSlidesData(
  slides: HeroSlideRecord[],
): Promise<boolean> {
  const previous = state.heroSlides;
  state.heroSlides = slides;
  writeCache(CACHE_KEYS.heroSlides, slides);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return true;

  try {
    await saveHeroSlides(supabase, slides);
    const saved = await loadHeroSlides(supabase);
    state.heroSlides = saved;
    writeCache(CACHE_KEYS.heroSlides, saved);
    emit();
    return true;
  } catch (error) {
    state.heroSlides = previous;
    writeCache(CACHE_KEYS.heroSlides, previous);
    emit();
    console.error("[supabase] gagal menyimpan slide hero:", error);
    return false;
  }
}

export function useStorySteps(): StoryStepRecord[] {
  return useStore((snapshot) => snapshot.storySteps, EMPTY_STORY_STEPS);
}

export async function saveStorySteps(
  steps: StoryStepRecord[],
): Promise<boolean> {
  const previous = state.storySteps;
  state.storySteps = steps;
  writeCache(CACHE_KEYS.storySteps, steps);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return true;

  try {
    await persistStorySteps(supabase, steps);
    const saved = await loadStorySteps(supabase);
    state.storySteps = saved;
    writeCache(CACHE_KEYS.storySteps, saved);
    emit();
    return true;
  } catch (error) {
    state.storySteps = previous;
    writeCache(CACHE_KEYS.storySteps, previous);
    emit();
    console.error("[supabase] gagal menyimpan langkah cerita:", error);
    return false;
  }
}

export function useAiArchive(): AiArchiveItem[] {
  return useStore((snapshot) => snapshot.ai, EMPTY_AI);
}

function createLocalAiArchiveId(): string {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function prependAiArchive(item: AiArchiveDraft): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const rowId = supabase ? await persistAiArchive(supabase, item) : undefined;
  const archivedItem: AiArchiveItem = {
    ...item,
    id: rowId === undefined ? createLocalAiArchiveId() : `db-${rowId}`,
    rowId,
  };
  const next = [archivedItem, ...state.ai];
  state.ai = next;
  writeCache(CACHE_KEYS.ai, next);
  emit();
}

export async function removeAiArchive(id: string): Promise<void> {
  const item = state.ai.find((archiveItem) => archiveItem.id === id);
  if (!item) return;

  const supabase = getSupabaseBrowserClient();
  if (supabase && item.rowId !== undefined) {
    await deleteAiArchiveFromSupabase(supabase, item.rowId);
  }

  const next = state.ai.filter((archiveItem) => archiveItem.id !== id);
  state.ai = next;
  writeCache(CACHE_KEYS.ai, next);
  emit();
}

export function useActivityLogs(): string[] {
  return useStore((snapshot) => snapshot.logs, EMPTY_LOGS);
}

export function prependActivityLog(message: string) {
  customLogs = [message, ...customLogs].slice(0, 5);
  state.logs = combineLogs(customLogs);
  writeCache(CACHE_KEYS.logs, customLogs);
  emit();

  const supabase = getSupabaseBrowserClient();
  if (supabase) void persistActivityLog(supabase, message);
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
    emit();
  } catch {
    // Ignore storage errors.
  }
}

export type { AiArchiveDraft, AiArchiveRow, GalleryRecord };
