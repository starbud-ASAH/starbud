import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORIES,
  IMAGES,
  INITIAL_MENU,
  type ImageKey,
  type MenuItem,
} from "@/lib/data";

interface MenuRow {
  id: number;
  nama: string;
  deskripsi: string | null;
  harga: number;
  kategori_id: number;
  foto_url: string | null;
  urutan: number | null;
  aktif: boolean;
  is_favorit: boolean;
  tags: string | null;
}

interface CategoryRow {
  id: number;
  nama: string;
  urutan: number | null;
  aktif: boolean;
}

interface MenuState {
  items: MenuItem[];
  categoryIds: number[];
  categories: string[];
}

const MENU_COLUMNS =
  "id,nama,deskripsi,harga,kategori_id,foto_url,urutan,aktif,is_favorit,tags";

function imageKeyFromSrc(src: string | null): ImageKey {
  if (!src) return "a";
  const found = (Object.keys(IMAGES) as ImageKey[]).find(
    (key) => IMAGES[key] === src,
  );
  return found ?? "a";
}

function customImageFromSrc(src: string | null): string | undefined {
  if (!src) return undefined;
  if (src.startsWith("/images/")) return undefined;
  return src;
}

function rowToMenuItem(
  row: MenuRow,
  categoryIndexById: Map<number, number>,
): MenuItem {
  return {
    id: Number(row.id),
    n: row.nama,
    d: row.deskripsi ?? "",
    p: Number(row.harga) || 0,
    c: categoryIndexById.get(Number(row.kategori_id)) ?? 0,
    i: imageKeyFromSrc(row.foto_url),
    image: customImageFromSrc(row.foto_url),
    t: row.tags ?? "",
    on: row.aktif ? 1 : 0,
    fav: row.is_favorit,
  };
}

async function ensureCategories(sb: SupabaseClient): Promise<CategoryRow[]> {
  const select = () =>
    sb
      .from("kategori_menu")
      .select("id,nama,urutan,aktif")
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

  const first = await select();
  if (first.error) {
    console.error("[supabase] gagal memuat kategori:", first.error.message);
    return [];
  }

  const rows = (first.data ?? []) as CategoryRow[];
  if (rows.length) return rows;

  const { error } = await sb.from("kategori_menu").insert(
    CATEGORIES.map((nama, index) => ({
      nama,
      urutan: index + 1,
      aktif: true,
    })),
  );
  if (error) {
    console.error("[supabase] gagal menyemai kategori:", error.message);
    return [];
  }

  const seeded = await select();
  if (seeded.error) {
    console.error("[supabase] gagal memuat kategori:", seeded.error.message);
    return [];
  }
  return (seeded.data ?? []) as CategoryRow[];
}

function buildCategoryIndex(rows: CategoryRow[]): {
  categoryIndexById: Map<number, number>;
  categoryIds: number[];
  categories: string[];
} {
  const categoryIndexById = new Map<number, number>();
  const categoryIds: number[] = [];
  const categories: string[] = [];

  rows.forEach((row, position) => {
    categoryIndexById.set(Number(row.id), position);
    categoryIds[position] = Number(row.id);
    categories[position] = row.nama;
  });

  return { categoryIndexById, categoryIds, categories };
}

function menuItemToRow(item: MenuItem, categoryIds: number[], urutan: number) {
  return {
    nama: item.n.trim(),
    deskripsi: item.d,
    harga: Math.max(0, Math.round(item.p)),
    kategori_id: categoryIds[item.c] ?? categoryIds[0],
    foto_url: item.image || IMAGES[item.i] || IMAGES.a,
    urutan,
    aktif: Boolean(item.on),
    is_favorit: Boolean(item.fav),
    tags: item.t,
  };
}

export async function loadMenu(sb: SupabaseClient): Promise<MenuState> {
  const categoryRows = await ensureCategories(sb);
  const { categoryIndexById, categoryIds, categories } =
    buildCategoryIndex(categoryRows);

  const select = () =>
    sb
      .from("menu")
      .select(MENU_COLUMNS)
      .order("kategori_id", { ascending: true })
      .order("urutan", { ascending: true })
      .order("id", { ascending: true });

  const first = await select();
  if (first.error) {
    console.error("[supabase] gagal memuat menu:", first.error.message);
    return { items: INITIAL_MENU, categoryIds, categories };
  }

  const rows = (first.data ?? []) as MenuRow[];
  if (rows.length) {
    return {
      items: rows.map((row) => rowToMenuItem(row, categoryIndexById)),
      categoryIds,
      categories,
    };
  }

  const seed = INITIAL_MENU.map((item, index) =>
    menuItemToRow(item, categoryIds, index + 1),
  );
  const inserted = await sb.from("menu").insert(seed);
  if (inserted.error) {
    console.error("[supabase] gagal menyemai menu:", inserted.error.message);
    return { items: INITIAL_MENU, categoryIds, categories };
  }

  const seeded = await select();
  if (seeded.error) {
    console.error("[supabase] gagal memuat menu:", seeded.error.message);
    return { items: INITIAL_MENU, categoryIds, categories };
  }

  return {
    items: ((seeded.data ?? []) as MenuRow[]).map((row) =>
      rowToMenuItem(row, categoryIndexById),
    ),
    categoryIds,
    categories,
  };
}

export async function persistMenu(
  sb: SupabaseClient,
  previous: MenuItem[],
  next: MenuItem[],
): Promise<void> {
  const categories = await ensureCategories(sb);
  const { categoryIds } = buildCategoryIndex(categories);

  const nextIds = new Set(
    next.filter((item) => item.id > 0).map((item) => item.id),
  );
  const removed = previous
    .filter((item) => item.id > 0 && !nextIds.has(item.id))
    .map((item) => item.id);

  if (removed.length) {
    const { error } = await sb.from("menu").delete().in("id", removed);
    if (error) {
      console.error("[supabase] gagal menghapus menu:", error.message);
      return;
    }
  }

  for (let index = 0; index < next.length; index += 1) {
    const item = next[index];
    const row = menuItemToRow(item, categoryIds, index + 1);
    if (item.id > 0) {
      const { error } = await sb.from("menu").update(row).eq("id", item.id);
      if (error) {
        console.error("[supabase] gagal memperbarui menu:", error.message);
      }
    } else {
      const { error } = await sb.from("menu").insert(row);
      if (error) {
        console.error("[supabase] gagal menambah menu:", error.message);
      }
    }
  }
}
