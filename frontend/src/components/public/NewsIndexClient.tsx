"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NewsCard } from "@/components/public/NewsCard";
import { PageHero } from "@/components/public/PageHero";
import { PublicSelect } from "@/components/public/PublicSelect";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { PUBLIC_PAGE_META } from "@/lib/public-page-meta";
import type { NewsArticle } from "@/lib/types/news";

const NEWS_PAGE_SIZE = 4;

export function NewsIndexClient({
  initialItems,
  hasError = false,
}: {
  initialItems: NewsArticle[];
  hasError?: boolean;
}) {
  usePublicScrollAnimations();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of initialItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"),
    );
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${item.title} ${item.summary} ${item.category}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [initialItems, query, category]);

  const pageCount = Math.max(
    1,
    Math.ceil(filteredItems.length / NEWS_PAGE_SIZE),
  );
  const currentPage = Math.min(page, pageCount - 1);
  const pageStart = currentPage * NEWS_PAGE_SIZE;
  const pageItems = filteredItems.slice(pageStart, pageStart + NEWS_PAGE_SIZE);

  const visiblePageNumbers = useMemo(() => {
    const windowSize = Math.min(5, pageCount);
    const start = Math.max(
      0,
      Math.min(currentPage - 2, pageCount - windowSize),
    );
    return Array.from({ length: windowSize }, (_, index) => start + index);
  }, [currentPage, pageCount]);

  if (hasError) {
    return (
      <div className="news-page">
        <PageHero
          title={PUBLIC_PAGE_META.berita.heroTitle}
          description={PUBLIC_PAGE_META.berita.description}
        />
        <section className="news-index-page">
          <div className="w">
            <p className="news-state-message" role="alert">
              Berita belum dapat dimuat. Silakan coba lagi nanti.
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="news-page">
      <PageHero
        title={PUBLIC_PAGE_META.berita.heroTitle}
        description={PUBLIC_PAGE_META.berita.description}
      />

      <section className="news-index-page">
        <div className="w">

        {initialItems.length ? (
          <>
            <div className="news-index-toolbar">
              <label className="news-index-search">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="5.5" />
                  <path d="m13 13 4 4" />
                </svg>
                <input
                  type="search"
                  aria-label="Cari berita"
                  placeholder="Cari berita…"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                />
              </label>

              <div className="news-index-filter">
                <PublicSelect
                  id="news-category-filter"
                  ariaLabel="Filter kategori berita"
                  value={category}
                  options={[
                    { value: "all", label: "Semua kategori" },
                    ...categories.map(([name]) => ({
                      value: name,
                      label: name,
                    })),
                  ]}
                  onChange={(nextValue) => {
                    setCategory(nextValue);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            {pageItems.length ? (
              <div className="home-news-grid" data-count={pageItems.length}>
                {pageItems.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="news-state-message">
                <p>Tidak ada berita yang cocok dengan pencarian atau filter.</p>
                <button
                  type="button"
                  className="news-index-reset"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                    setPage(1);
                  }}
                >
                  Tampilkan semua berita
                </button>
              </div>
            )}

            {pageCount > 1 ? (
              <nav
                className="news-index-pagination"
                aria-label="Navigasi halaman berita"
              >
                <span className="news-index-pagination-status" aria-live="polite">
                  Menampilkan {pageStart + 1}–
                  {Math.min(pageStart + NEWS_PAGE_SIZE, filteredItems.length)}{" "}
                  dari {filteredItems.length} berita
                </span>
                <div className="news-index-pagination-controls">
                  <button
                    type="button"
                    className="news-index-page-nav reflect-button"
                    aria-label="Halaman sebelumnya"
                    disabled={currentPage === 0}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>

                  <div
                    className="news-index-page-numbers"
                    role="group"
                    aria-label="Pilih halaman berita"
                  >
                    {visiblePageNumbers.map((index) => (
                      <button
                        type="button"
                        key={index}
                        className={`reflect-button${index === currentPage ? " is-current" : ""}`}
                        aria-current={index === currentPage ? "page" : undefined}
                        aria-label={`Halaman ${index + 1}`}
                        onClick={() => setPage(index)}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="news-index-page-nav reflect-button"
                    aria-label="Halaman berikutnya"
                    disabled={currentPage >= pageCount - 1}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </nav>
            ) : null}
          </>
        ) : (
          <div className="news-state-message">
            <p>Belum ada berita yang dipublikasikan.</p>
            <Link href="/">Kembali ke beranda</Link>
          </div>
        )}
        </div>
      </section>
    </div>
  );
}
