import type { SupabaseClient } from "@supabase/supabase-js";

export interface AiArchiveRow {
  id: number;
  h: string;
  c: string;
  t: string;
  f: string;
}

export type AiArchiveDraft = Omit<AiArchiveRow, "id">;

interface IdeRow {
  id: number;
  topik: string | null;
  judul: string | null;
  caption: string | null;
  hashtag: string | null;
  hashtags: string | null;
  jenis_konten: string | null;
  format: string | null;
}

export async function loadAiArchive(
  sb: SupabaseClient,
): Promise<AiArchiveRow[]> {
  const { data, error } = await sb
    .from("ide_konten")
    .select("id,topik,judul,caption,hashtag,hashtags,jenis_konten,format")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[supabase] gagal memuat arsip AI:", error.message);
    return [];
  }

  return ((data ?? []) as IdeRow[]).map((row) => ({
    id: row.id,
    h: row.judul ?? row.topik ?? "",
    c: row.caption ?? "",
    t: row.hashtags ?? row.hashtag ?? "",
    f: row.format ?? row.jenis_konten ?? "",
  }));
}

export async function persistAiArchive(
  sb: SupabaseClient,
  item: AiArchiveDraft,
): Promise<number> {
  const topik = item.h.trim() || item.c.trim().slice(0, 80) || "Ide konten";
  const { data, error } = await sb
    .from("ide_konten")
    .insert({
      topik,
      judul: item.h,
      target_audiens: null,
      jenis_konten: item.f || null,
      konsep: null,
      caption: item.c,
      hashtag: item.t,
      hashtags: item.t,
      format: item.f,
      admin_id: null,
    })
    .select("id")
    .single();
  if (error) {
    throw new Error(`[supabase] gagal menyimpan arsip AI: ${error.message}`);
  }
  if (typeof data?.id !== "number") {
    throw new Error("[supabase] arsip AI tersimpan tanpa ID yang valid.");
  }
  return data.id;
}

export async function deleteAiArchive(
  sb: SupabaseClient,
  id: number,
): Promise<void> {
  const { error } = await sb.from("ide_konten").delete().eq("id", id);
  if (error) {
    throw new Error(`[supabase] gagal menghapus arsip AI: ${error.message}`);
  }
}
