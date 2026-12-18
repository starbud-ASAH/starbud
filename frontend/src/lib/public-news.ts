import type { NewsArticle } from "@/lib/types/news";

export type PublishedArticleResult =
  | { status: "ok"; article: NewsArticle }
  | { status: "missing" }
  | { status: "error" };

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000"
  ).replace(/\/+$/, "");
}

export type PublishedNewsResult =
  | { status: "ok"; items: NewsArticle[] }
  | { status: "error" };

export async function getPublishedNews(): Promise<PublishedNewsResult> {
  try {
    const response = await fetch(`${getApiBase()}/api/v1/news`, {
      cache: "no-store",
    });
    if (!response.ok) return { status: "error" };
    const data = (await response.json()) as { items?: NewsArticle[] };
    return { status: "ok", items: data.items ?? [] };
  } catch {
    return { status: "error" };
  }
}

export async function getPublishedArticle(
  slug: string,
): Promise<PublishedArticleResult> {
  try {
    const response = await fetch(
      `${getApiBase()}/api/v1/news/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (response.status === 404) {
      return { status: "missing" };
    }
    if (!response.ok) {
      return { status: "error" };
    }
    const data = (await response.json()) as { item?: NewsArticle };
    if (!data?.item) {
      return { status: "missing" };
    }
    return { status: "ok", article: data.item };
  } catch {
    return { status: "error" };
  }
}
