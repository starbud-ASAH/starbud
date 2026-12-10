"use client";

import Link from "next/link";
import { NewsCard } from "@/components/public/NewsCard";
import { usePublishedNews } from "@/components/public/usePublishedNews";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";

export default function NewsIndexPage() {
  usePublicScrollAnimations();
  const { items, loading, hasError } = usePublishedNews();

  return (
    <section className="news-index-page">
      <div className="w">
        <header className="news-index-heading">
          <p>WARKOP STARBUD · CITRA NIAGA</p>
          <h1 className="home-news-title">Berita Starbud</h1>
          <span>Kabar terbaru, cerita, dan informasi dari Starbud.</span>
        </header>

        {hasError ? (
          <p className="news-state-message" role="alert">
            Berita belum dapat dimuat. Silakan coba lagi nanti.
          </p>
        ) : loading && items.length === 0 ? (
          <p className="news-state-message" role="status">
            Memuat berita…
          </p>
        ) : items.length ? (
          <div className="home-news-grid">
            {items.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="news-state-message">
            <p>Belum ada berita yang dipublikasikan.</p>
            <Link href="/">Kembali ke beranda</Link>
          </div>
        )}
      </div>
    </section>
  );
}
