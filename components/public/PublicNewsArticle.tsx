"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatNewsDate } from "@/components/public/NewsCard";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import {
  ApiRequestError,
  fetchPublicNewsArticle,
} from "@/lib/api/client";
import type { NewsArticle } from "@/lib/repositories/news";

type NewsLoadPhase = "loading" | "loaded" | "not-found" | "error";

interface NewsLoadState {
  slug: string;
  phase: NewsLoadPhase;
  article: NewsArticle | null;
}

export function PublicNewsArticle({ slug }: { slug: string }) {
  usePublicScrollAnimations();
  const [result, setResult] = useState<NewsLoadState>({
    slug: "",
    phase: "loading",
    article: null,
  });
  const view =
    result.slug === slug
      ? result
      : { slug, phase: "loading" as const, article: null };

  useEffect(() => {
    let cancelled = false;

    fetchPublicNewsArticle(slug)
      .then((article) => {
        if (!cancelled) setResult({ slug, phase: "loaded", article });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiRequestError && error.status === 404) {
          setResult({ slug, phase: "not-found", article: null });
          return;
        }
        console.error("[api] gagal memuat detail berita:", error);
        setResult({ slug, phase: "error", article: null });
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <section className="news-detail-page">
      <div className="w">
        {view.phase === "loading" ? (
          <p className="news-state-message" role="status">
            Memuat berita…
          </p>
        ) : view.phase === "error" ? (
          <div className="news-state-message" role="alert">
            <p>Berita tidak dapat dimuat saat ini. Silakan coba lagi nanti.</p>
            <Link href="/berita">Kembali ke berita</Link>
          </div>
        ) : view.phase === "not-found" || !view.article ? (
          <div className="news-state-message">
            <h1>Berita tidak ditemukan</h1>
            <p>Berita ini mungkin belum dipublikasikan atau sudah dihapus.</p>
            <Link href="/berita">Kembali ke berita</Link>
          </div>
        ) : (
          <article className="news-detail">
            <Link className="news-detail-back" href="/berita">
              ← Semua berita
            </Link>
            <span className="home-news-badge">{view.article.category}</span>
            <h1>{view.article.title}</h1>
            <p className="news-detail-date">
              {formatNewsDate(view.article.publishedAt)}
            </p>
            <Image
              className="news-detail-image"
              src={view.article.imageUrl}
              alt={view.article.title}
              width={1600}
              height={900}
              priority
              unoptimized
            />
            <p className="news-detail-summary">{view.article.summary}</p>
            <div className="news-detail-body">{view.article.body}</div>
          </article>
        )}
      </div>
    </section>
  );
}
