import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PROMO, HERO_SLIDES, type PromoBeranda } from "../../lib/data.js";

export interface HeroSlideRecord {
  id: number;
  src: string;
  alt: string;
  urutan: number;
  aktif: boolean;
}

interface PromoRow {
  aktif: boolean;
  badge: string | null;
  diskon: string | null;
  judul: string | null;
  deskripsi: string | null;
  kode: string | null;
  catatan: string | null;
  banner_url: string | null;
}

interface HeroSlideRow {
  id: number;
  media_url: string | null;
  alt: string | null;
  urutan: number | null;
  aktif: boolean;
}

const PROMO_COLUMNS =
  "id,aktif,badge,diskon,judul,deskripsi,kode,catatan,banner_url";
const SLIDE_COLUMNS = "id,media_url,alt,urutan,aktif";

function isMissingTable(error: { code?: string; message?: string }): boolean {
  const message = error.message?.toLowerCase() ?? "";
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

function fallbackSlides(): HeroSlideRecord[] {
  return HERO_SLIDES.map((slide, index) => ({
    id: index + 1,
    src: slide.src,
    alt: slide.alt,
    urutan: index + 1,
    aktif: true,
  }));
}

function rowToPromo(row: PromoRow): PromoBeranda {
  return {
    aktif: row.aktif,
    badge: row.badge ?? "",
    diskon: row.diskon ?? "",
    judul: row.judul ?? "",
    deskripsi: row.deskripsi ?? "",
    kode: row.kode ?? "",
    catatan: row.catatan ?? "",
    bannerUrl: row.banner_url ?? "",
  };
}

function rowToSlide(row: HeroSlideRow): HeroSlideRecord {
  return {
    id: Number(row.id),
    src: row.media_url ?? HERO_SLIDES[0].src,
    alt: row.alt ?? "",
    urutan: Number(row.urutan) || 0,
    aktif: row.aktif,
  };
}

function promoToRow(promo: PromoBeranda) {
  return {
    id: 1,
    aktif: promo.aktif,
    badge: promo.badge,
    diskon: promo.diskon,
    judul: promo.judul,
    deskripsi: promo.deskripsi,
    kode: promo.kode,
    catatan: promo.catatan,
    banner_url: promo.bannerUrl,
  };
}

export async function loadPromo(sb: SupabaseClient): Promise<PromoBeranda> {
  const first = await sb
    .from("promo_beranda")
    .select(PROMO_COLUMNS)
    .eq("id", 1)
    .maybeSingle();

  if (first.error) {
    if (isMissingTable(first.error)) return DEFAULT_PROMO;
    throw new Error(`[supabase] gagal memuat promo: ${first.error.message}`);
  }

  if (first.data) return rowToPromo(first.data as PromoRow);

  const { error } = await sb.from("promo_beranda").insert(promoToRow(DEFAULT_PROMO));
  if (error) {
    throw new Error(`[supabase] gagal menyemai promo: ${error.message}`);
  }

  return DEFAULT_PROMO;
}

export async function savePromo(
  sb: SupabaseClient,
  promo: PromoBeranda,
): Promise<void> {
  const { error } = await sb
    .from("promo_beranda")
    .upsert(promoToRow(promo), { onConflict: "id" });
  if (error) {
    throw new Error(`[supabase] gagal menyimpan promo: ${error.message}`);
  }
}

export async function loadHeroSlides(
  sb: SupabaseClient,
): Promise<HeroSlideRecord[]> {
  const select = () =>
    sb
      .from("hero_slide")
      .select(SLIDE_COLUMNS)
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

  const first = await select();
  if (first.error) {
    if (isMissingTable(first.error)) return fallbackSlides();
    throw new Error(`[supabase] gagal memuat slide hero: ${first.error.message}`);
  }

  const rows = (first.data ?? []) as HeroSlideRow[];
  if (rows.length) return rows.map(rowToSlide);

  const seed = HERO_SLIDES.map((slide, index) => ({
    media_url: slide.src,
    alt: slide.alt,
    urutan: index + 1,
    aktif: true,
  }));
  const { error } = await sb.from("hero_slide").insert(seed);
  if (error) {
    throw new Error(`[supabase] gagal menyemai slide hero: ${error.message}`);
  }

  const seeded = await select();
  if (seeded.error) {
    throw new Error(`[supabase] gagal memuat slide hero: ${seeded.error.message}`);
  }
  return ((seeded.data ?? []) as HeroSlideRow[]).map(rowToSlide);
}

export async function saveHeroSlides(
  sb: SupabaseClient,
  slides: HeroSlideRecord[],
): Promise<void> {
  const { error: deleteError } = await sb
    .from("hero_slide")
    .delete()
    .gte("id", 0);
  if (deleteError) {
    throw new Error(
      `[supabase] gagal menghapus slide hero: ${deleteError.message}`,
    );
  }

  const rows = slides.map((slide, index) => ({
    media_url: slide.src,
    alt: slide.alt,
    urutan: index + 1,
    aktif: slide.aktif,
  }));
  const { error } = await sb.from("hero_slide").insert(rows);
  if (error) {
    throw new Error(`[supabase] gagal menyimpan slide hero: ${error.message}`);
  }
}
