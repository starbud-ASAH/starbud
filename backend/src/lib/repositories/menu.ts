import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORIES,
  IMAGES,
  INITIAL_MENU,
  type ImageKey,
  type MenuItem,
  normalizeMenuVariants,
} from "../../lib/data.js";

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
  variants: unknown;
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
  "id,nama,deskripsi,harga,kategori_id,foto_url,urutan,aktif,is_favorit,tags,variants";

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
    variants: normalizeMenuVariants(row.variants, Number(row.harga) || 0),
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
    variants: item.variants ?? [],
    kategori_id: categoryIds[item.c] ?? categoryIds[0],
    foto_url: item.image || IMAGES[item.i] || IMAGES.a,
    urutan,
    aktif: Boolean(item.on),
    is_favorit: Boolean(item.fav),
    tags: item.t,
  };
}

function sameMenuData(
  first: MenuItem,
  second: MenuItem,
  categoryIds: number[],
): boolean {
  const firstRow = menuItemToRow(first, categoryIds, 0);
  const secondRow = menuItemToRow(second, categoryIds, 0);
  return (
    firstRow.nama === secondRow.nama &&
    firstRow.deskripsi === secondRow.deskripsi &&
    firstRow.harga === secondRow.harga &&
    JSON.stringify(firstRow.variants) === JSON.stringify(secondRow.variants) &&
    firstRow.kategori_id === secondRow.kategori_id &&
    firstRow.foto_url === secondRow.foto_url &&
    firstRow.aktif === secondRow.aktif &&
    firstRow.is_favorit === secondRow.is_favorit &&
    firstRow.tags === secondRow.tags
  );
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
): Promise<MenuItem[]> {
  const categories = await ensureCategories(sb);
  const { categoryIndexById, categoryIds } = buildCategoryIndex(categories);
  if (!categoryIds.length) {
    throw new Error("[supabase] kategori menu tidak tersedia.");
  }

  const nextIds = new Set(
    next.filter((item) => item.id > 0).map((item) => item.id),
  );
  const removed = previous
    .filter((item) => item.id > 0 && !nextIds.has(item.id))
    .map((item) => item.id);

  if (removed.length) {
    const { error } = await sb.from("menu").delete().in("id", removed);
    if (error) {
      throw new Error(`[supabase] gagal menghapus menu: ${error.message}`);
    }
  }

  const previousById = new Map(previous.map((item) => [item.id, item]));
  const savedItems = [...next];

  for (let index = 0; index < next.length; index += 1) {
    const item = next[index];
    const row = menuItemToRow(item, categoryIds, index + 1);
    if (row.kategori_id === undefined) {
      throw new Error("[supabase] kategori menu yang dipilih tidak valid.");
    }

    if (item.id > 0) {
      const oldItem = previousById.get(item.id);
      if (oldItem && sameMenuData(oldItem, item, categoryIds)) {
        continue;
      }

      const { data, error } = await sb
        .from("menu")
        .update(row)
        .eq("id", item.id)
        .select(MENU_COLUMNS)
        .single();
      if (error) {
        throw new Error(
          `[supabase] gagal memperbarui menu: ${error.message}`,
        );
      }
      savedItems[index] = rowToMenuItem(
        data as MenuRow,
        categoryIndexById,
      );
    } else {
      const { data, error } = await sb
        .from("menu")
        .insert(row)
        .select(MENU_COLUMNS)
        .single();
      if (error) {
        throw new Error(`[supabase] gagal menambah menu: ${error.message}`);
      }
      savedItems[index] = rowToMenuItem(
        data as MenuRow,
        categoryIndexById,
      );
    }
  }

  return savedItems;
}
