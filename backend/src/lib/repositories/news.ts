import type { SupabaseClient } from "@supabase/supabase-js";

export type NewsStatus = "draft" | "published";

export interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  imageUrl: string;
  category: string;
  status: NewsStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type NewsInput = Omit<
  NewsArticle,
  "id" | "publishedAt" | "createdAt" | "updatedAt"
>;

interface NewsRow {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_utama: string;
  kategori: string;
  status_publikasi: NewsStatus;
  tanggal_publikasi: string | null;
  created_at: string;
  updated_at: string;
}

const NEWS_COLUMNS =
  "id,judul,slug,ringkasan,isi,gambar_utama,kategori,status_publikasi,tanggal_publikasi,created_at,updated_at";

export class NewsNotFoundError extends Error {
  constructor() {
    super("Berita tidak ditemukan.");
    this.name = "NewsNotFoundError";
  }
}

function rowToNews(row: NewsRow): NewsArticle {
  return {
    id: Number(row.id),
    title: row.judul,
    slug: row.slug,
    summary: row.ringkasan,
    body: row.isi,
    imageUrl: row.gambar_utama,
    category: row.kategori,
    status: row.status_publikasi,
    publishedAt: row.tanggal_publikasi,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function loadNews(
  supabase: SupabaseClient,
  publishedOnly = false,
): Promise<NewsArticle[]> {
  let query = supabase.from("berita").select(NEWS_COLUMNS);
  if (publishedOnly) {
    query = query.eq("status_publikasi", "published");
  }
  const { data, error } = await query
    .order(publishedOnly ? "tanggal_publikasi" : "updated_at", {
      ascending: false,
    })
    .order("id", { ascending: false });

  if (error) {
    console.error("[supabase] gagal memuat berita:", error.message);
    throw error;
  }
  return ((data ?? []) as NewsRow[]).map(rowToNews);
}

export async function loadPublishedNewsBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<NewsArticle | null> {
  const { data, error } = await supabase
    .from("berita")
    .select(NEWS_COLUMNS)
    .eq("slug", slug)
    .eq("status_publikasi", "published")
    .maybeSingle();

  if (error) {
    console.error("[supabase] gagal memuat detail berita:", error.message);
    throw error;
  }
  return data ? rowToNews(data as NewsRow) : null;
}

function newsToRow(input: NewsInput, publishedAt: string | null) {
  return {
    judul: input.title.trim(),
    slug: input.slug.trim(),
    ringkasan: input.summary.trim(),
    isi: input.body.trim(),
    gambar_utama: input.imageUrl.trim(),
    kategori: input.category.trim(),
    status_publikasi: input.status,
    tanggal_publikasi: publishedAt,
  };
}

export async function createNews(
  supabase: SupabaseClient,
  input: NewsInput,
): Promise<NewsArticle> {
  const publishedAt =
    input.status === "published" ? new Date().toISOString() : null;
  const { data, error } = await supabase
    .from("berita")
    .insert(newsToRow(input, publishedAt))
    .select(NEWS_COLUMNS)
    .single();

  if (error) {
    console.error("[supabase] gagal menambah berita:", error.message);
    throw error;
  }
  return rowToNews(data as NewsRow);
}

export async function updateNews(
  supabase: SupabaseClient,
  id: number,
  input: NewsInput,
): Promise<NewsArticle> {
  const { data: current, error: currentError } = await supabase
    .from("berita")
    .select("status_publikasi,tanggal_publikasi")
    .eq("id", id)
    .maybeSingle();

  if (currentError) {
    console.error("[supabase] gagal membaca berita sebelum diperbarui:", currentError.message);
    throw currentError;
  }
  if (!current) throw new NewsNotFoundError();

  const publishedAt =
    input.status !== "published"
      ? null
      : current.status_publikasi === "published" && current.tanggal_publikasi
        ? current.tanggal_publikasi
        : new Date().toISOString();
  const { data, error } = await supabase
    .from("berita")
    .update(newsToRow(input, publishedAt))
    .eq("id", id)
    .select(NEWS_COLUMNS)
    .single();

  if (error) {
    console.error("[supabase] gagal memperbarui berita:", error.message);
    throw error;
  }
  return rowToNews(data as NewsRow);
}

export async function deleteNews(
  supabase: SupabaseClient,
  id: number,
): Promise<void> {
  const { data, error } = await supabase
    .from("berita")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[supabase] gagal menghapus berita:", error.message);
    throw error;
  }
  if (!data) throw new NewsNotFoundError();
}
