import type { SupabaseClient } from "@supabase/supabase-js";

export async function loadFavorites(
  sb: SupabaseClient,
  visitorId: string,
): Promise<number[]> {
  const { data, error } = await sb
    .from("favorites")
    .select("menu_id")
    .eq("visitor_id", visitorId);

  if (error) {
    console.error("[supabase] gagal memuat favorit:", error.message);
    return [];
  }

  return ((data ?? []) as Array<{ menu_id: number }>).map((row) =>
    Number(row.menu_id),
  );
}

export async function addFavorite(
  sb: SupabaseClient,
  visitorId: string,
  menuId: number,
): Promise<void> {
  const { error } = await sb
    .from("favorites")
    .upsert(
      { visitor_id: visitorId, menu_id: menuId },
      { onConflict: "visitor_id,menu_id" },
    );
  if (error) {
    console.error("[supabase] gagal menyimpan favorit:", error.message);
  }
}

export async function removeFavorite(
  sb: SupabaseClient,
  visitorId: string,
  menuId: number,
): Promise<void> {
  const { error } = await sb
    .from("favorites")
    .delete()
    .eq("visitor_id", visitorId)
    .eq("menu_id", menuId);
  if (error) {
    console.error("[supabase] gagal menghapus favorit:", error.message);
  }
}
