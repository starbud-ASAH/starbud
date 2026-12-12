import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  loadNews,
  loadPublishedNewsBySlug,
  type NewsArticle,
} from "@/lib/repositories/news";
import { supabaseAdmin } from "./supabase-admin";

export type PublishedNewsResult =
  | { status: "ok"; items: NewsArticle[] }
  | { status: "error" };

export type PublishedArticleResult =
  | { status: "ok"; article: NewsArticle }
  | { status: "missing" }
  | { status: "error" };

export async function getPublishedNews(): Promise<PublishedNewsResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("news-articles");

  try {
    return { status: "ok", items: await loadNews(supabaseAdmin, true) };
  } catch {
    return { status: "error" };
  }
}

export async function getPublishedArticle(
  slug: string,
): Promise<PublishedArticleResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("news-articles");

  try {
    const article = await loadPublishedNewsBySlug(supabaseAdmin, slug);
    return article ? { status: "ok", article } : { status: "missing" };
  } catch {
    return { status: "error" };
  }
}
