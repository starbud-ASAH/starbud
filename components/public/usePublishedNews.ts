"use client";

import { useEffect, useState } from "react";
import { fetchPublicNewsItems } from "@/lib/api/client";
import type { NewsArticle } from "@/lib/repositories/news";

export function usePublishedNews() {
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchPublicNewsItems()
      .then((news) => {
        if (!cancelled) setItems(news);
      })
      .catch((error: unknown) => {
        console.error("[api] gagal memuat berita publik:", error);
        if (!cancelled) setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loading, hasError };
}
