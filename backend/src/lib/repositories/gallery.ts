import type { SupabaseClient } from "@supabase/supabase-js";
import { GALLERY_ITEMS, IMAGES } from "../../lib/data.js";

export interface GalleryRecord {
  id: number;
  src: string;
  title: string;
  time: string;
  aspect: string;
  rotate: string;
  urutan: number;
  aktif: boolean;
}

interface GalleryRow {
  id: number;
  foto_url: string | null;
  alt_text: string | null;
  urutan: number | null;
  aktif: boolean;
  waktu: string | null;
  aspek: string | null;
  rotasi: string | null;
}

const COLUMNS =
  "id,foto_url,alt_text,urutan,aktif,waktu,aspek,rotasi";

function rowToRecord(row: GalleryRow): GalleryRecord {
  return {
    id: Number(row.id),
    src: row.foto_url || IMAGES.g1,
    title: row.alt_text ?? "",
    time: row.waktu ?? "",
    aspect: row.aspek ?? "4/3",
    rotate: row.rotasi ?? "0deg",
    urutan: Number(row.urutan) || 0,
    aktif: row.aktif,
  };
}

function seedRows() {
  return GALLERY_ITEMS.map((item) => ({
    foto_url: IMAGES[item.key],
    alt_text: item.title,
    urutan: item.index,
    aktif: true,
    waktu: item.time,
    aspek: item.aspect,
    rotasi: item.rotate,
  }));
}

export async function loadGallery(
  sb: SupabaseClient,
): Promise<GalleryRecord[]> {
  const select = () =>
    sb
      .from("galeri")
      .select(COLUMNS)
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

  const first = await select();
  if (first.error) {
    console.error("[supabase] gagal memuat galeri:", first.error.message);
    return [];
  }

  const rows = (first.data ?? []) as GalleryRow[];
  if (rows.length) return rows.map(rowToRecord);

  const { error } = await sb.from("galeri").insert(seedRows());
  if (error) {
    console.error("[supabase] gagal menyemai galeri:", error.message);
    return GALLERY_ITEMS.map((item) => ({
      id: item.index,
      src: IMAGES[item.key],
      title: item.title,
      time: item.time,
      aspect: item.aspect,
      rotate: item.rotate,
      urutan: item.index,
      aktif: true,
    }));
  }

  const seeded = await select();
  if (seeded.error) {
    console.error("[supabase] gagal memuat galeri:", seeded.error.message);
    return [];
  }
  return ((seeded.data ?? []) as GalleryRow[]).map(rowToRecord);
}

export async function createGalleryItem(
  sb: SupabaseClient,
  src: string,
  title: string,
): Promise<void> {
  const { data, error } = await sb
    .from("galeri")
    .select("urutan")
    .order("urutan", { ascending: false })
    .limit(1);

  if (error) {
    console.error("[supabase] gagal membaca urutan galeri:", error.message);
  }

  const max = Number((data?.[0] as { urutan?: number } | undefined)?.urutan) || 0;

  const { error: insertError } = await sb.from("galeri").insert({
    foto_url: src,
    alt_text: title,
    urutan: max + 1,
    aktif: true,
    waktu: "",
    aspek: "4/3",
    rotasi: "0deg",
  });
  if (insertError) {
    console.error("[supabase] gagal menambah galeri:", insertError.message);
  }
}

export async function updateGalleryItem(
  sb: SupabaseClient,
  id: number,
  patch: {
    title?: string;
    aktif?: boolean;
    src?: string;
    time?: string;
    aspect?: string;
    rotate?: string;
  },
): Promise<void> {
  const row: Record<string, string | boolean> = {};
  if (patch.title !== undefined) row.alt_text = patch.title;
  if (patch.aktif !== undefined) row.aktif = patch.aktif;
  if (patch.src !== undefined) row.foto_url = patch.src;
  if (patch.time !== undefined) row.waktu = patch.time;
  if (patch.aspect !== undefined) row.aspek = patch.aspect;
  if (patch.rotate !== undefined) row.rotasi = patch.rotate;
  if (!Object.keys(row).length) return;

  const { error } = await sb.from("galeri").update(row).eq("id", id);
  if (error) {
    console.error("[supabase] gagal menyimpan galeri:", error.message);
  }
}

export async function deleteGalleryItem(
  sb: SupabaseClient,
  id: number,
): Promise<void> {
  const { error } = await sb.from("galeri").delete().eq("id", id);
  if (error) {
    console.error("[supabase] gagal menghapus galeri:", error.message);
  }
}
