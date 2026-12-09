import type { SupabaseClient } from "@supabase/supabase-js";

export interface AiArchiveRow {
  h: string;
  c: string;
  t: string;
  f: string;
}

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
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("[supabase] gagal memuat arsip AI:", error.message);
    return [];
  }

  return ((data ?? []) as IdeRow[]).map((row) => ({
    h: row.judul ?? row.topik ?? "",
    c: row.caption ?? "",
    t: row.hashtags ?? row.hashtag ?? "",
    f: row.format ?? row.jenis_konten ?? "",
  }));
}

export async function persistAiArchive(
  sb: SupabaseClient,
  item: AiArchiveRow,
): Promise<void> {
  const topik = item.h.trim() || item.c.trim().slice(0, 80) || "Ide konten";
  const { error } = await sb.from("ide_konten").insert({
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
  });
  if (error) {
    console.error("[supabase] gagal menyimpan arsip AI:", error.message);
  }
}
