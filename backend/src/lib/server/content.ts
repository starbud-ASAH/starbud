import {
  CATEGORIES,
  DEFAULT_PROMO,
  HERO_SLIDES,
  INITIAL_MENU,
  type MenuItem,
  type PromoBeranda,
  type SiteSettings,
} from "../../lib/data.js";
import { loadActivityLogs } from "../../lib/repositories/activity.js";
import { loadAiArchive, type AiArchiveRow } from "../../lib/repositories/ai.js";
import {
  loadHeroSlides,
  loadPromo,
  type HeroSlideRecord,
} from "../../lib/repositories/content.js";
import { loadFavorites } from "../../lib/repositories/favorites.js";
import { loadGallery, type GalleryRecord } from "../../lib/repositories/gallery.js";
import { loadMenu } from "../../lib/repositories/menu.js";
import {
  loadSiteSettings,
  loadStorySteps,
  type StoryStepRecord,
} from "../../lib/repositories/settings.js";
import { supabaseAdmin } from "./supabase-admin.js";

export interface AppData {
  menu: MenuItem[];
  categories: string[];
  settings: SiteSettings;
  gallery: GalleryRecord[];
  ai: AiArchiveRow[];
  logs: string[];
  promo: PromoBeranda;
  heroSlides: HeroSlideRecord[];
  storySteps: StoryStepRecord[];
  favorites: number[];
}

async function safely<T>(
  label: string,
  fn: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error(`[api] gagal memuat ${label}:`, error);
    return fallback;
  }
}

const fallbackSlides: HeroSlideRecord[] = HERO_SLIDES.map((slide, index) => ({
  id: index + 1,
  src: slide.src,
  alt: slide.alt,
  urutan: index + 1,
  aktif: true,
}));

export async function getBootstrapData(
  visitorId?: string,
  options: { includePrivate?: boolean } = {},
): Promise<AppData> {
  const includePrivate = options.includePrivate ?? false;
  const [
    menuData,
    settings,
    gallery,
    ai,
    logs,
    promo,
    heroSlides,
    storySteps,
    favorites,
  ] = await Promise.all([
    safely("menu", () => loadMenu(supabaseAdmin), {
      items: INITIAL_MENU,
      categoryIds: [],
      categories: [...CATEGORIES],
    }),
    safely("pengaturan", () => loadSiteSettings(supabaseAdmin), {}),
    safely("galeri", () => loadGallery(supabaseAdmin), []),
    includePrivate
      ? safely("arsip ide", () => loadAiArchive(supabaseAdmin), [])
      : Promise.resolve([]),
    includePrivate
      ? safely("log aktivitas", () => loadActivityLogs(supabaseAdmin), [])
      : Promise.resolve([]),
    safely("promo", () => loadPromo(supabaseAdmin), DEFAULT_PROMO),
    safely("slide hero", () => loadHeroSlides(supabaseAdmin), fallbackSlides),
    safely("langkah cerita", () => loadStorySteps(supabaseAdmin), []),
    visitorId
      ? safely("favorit", () => loadFavorites(supabaseAdmin, visitorId), [])
      : Promise.resolve([]),
  ]);

  return {
    menu: menuData.items,
    categories: menuData.categories.length
      ? menuData.categories
      : [...CATEGORIES],
    settings,
    gallery,
    ai,
    logs,
    promo,
    heroSlides,
    storySteps,
    favorites,
  };
}
