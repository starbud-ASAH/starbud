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

export interface ChatInferenceLogInput {
  pertanyaan: string;
  jawaban: string;
  source: "ai" | "local";
  route?: string;
  intent?: string;
  kategori?: string | null;
  skorKemiripan?: number;
  generationMode?: string;
  latencyMs?: number;
}

export interface ChatInferenceLogRow extends ChatInferenceLogInput {
  id: number;
  createdAt: string;
}

export async function recordChatInference(
  sb: SupabaseClient,
  entry: ChatInferenceLogInput,
): Promise<void> {
  const { error } = await sb.from("chatbot_inference_logs").insert({
    pertanyaan: entry.pertanyaan,
    jawaban: entry.jawaban,
    source: entry.source,
    route: entry.route ?? null,
    intent: entry.intent ?? null,
    kategori: entry.kategori ?? null,
    skor_kemiripan: entry.skorKemiripan ?? null,
    generation_mode: entry.generationMode ?? null,
    latency_ms: entry.latencyMs ?? null,
  });

  if (error) {
    console.warn("[supabase] gagal mencatat riwayat inferensi AI:", error.message);
  }
}

export async function loadChatInferences(
  sb: SupabaseClient,
  limit = 50,
): Promise<ChatInferenceLogRow[]> {
  const { data, error } = await sb
    .from("chatbot_inference_logs")
    .select(
      "id,pertanyaan,jawaban,source,route,intent,kategori,skor_kemiripan,generation_mode,latency_ms,created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.warn("[supabase] gagal memuat riwayat inferensi AI:", error.message);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: Number(row.id),
    pertanyaan: String(row.pertanyaan ?? ""),
    jawaban: String(row.jawaban ?? ""),
    source: row.source === "local" ? "local" : "ai",
    route: row.route ?? undefined,
    intent: row.intent ?? undefined,
    kategori: row.kategori ?? null,
    skorKemiripan:
      typeof row.skor_kemiripan === "number" ? row.skor_kemiripan : undefined,
    generationMode: row.generation_mode ?? undefined,
    latencyMs: typeof row.latency_ms === "number" ? row.latency_ms : undefined,
    createdAt: String(row.created_at ?? ""),
  }));
}
