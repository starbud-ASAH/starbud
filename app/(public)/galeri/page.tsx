"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { scrollSmoothTo } from "@/components/public/PublicSmoothScroll";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { GALLERY_ITEMS, IMAGES } from "@/lib/data";
import { useGalleryItems, type GalleryRecord } from "@/lib/storage";

const FALLBACK_GALLERY: GalleryRecord[] = GALLERY_ITEMS.map((item) => ({
  id: item.index,
  src: IMAGES[item.key],
  title: item.title,
  time: item.time,
  aspect: item.aspect,
  rotate: item.rotate,
  urutan: item.index,
  aktif: true,
}));

const MASONRY_ASPECTS = ["4/3", "3/4", "1/1", "3/4", "4/3", "5/4"] as const;
const GALLERY_PAGE_SIZE = 7;

const subscribeMounted = () => () => {};
const getMountedSnapshot = () => true;
const getMountedServerSnapshot = () => false;

function useMounted() {
  return useSyncExternalStore(
    subscribeMounted,
    getMountedSnapshot,
    getMountedServerSnapshot,
  );
}

export default function GaleriPage() {
  usePublicScrollAnimations();

  useEffect(() => {
    document.title = "Galeri · Warkop Starbud";
  }, []);

  const galleryItems = useGalleryItems();
  const items = galleryItems.length ? galleryItems : FALLBACK_GALLERY;
  const visibleItems = useMemo(
    () => items.filter((item) => item.aktif),
    [items],
  );
  const pageCount = Math.ceil(visibleItems.length / GALLERY_PAGE_SIZE);
  const [currentPage, setCurrentPage] = useState(0);
  const pageIndex = Math.min(currentPage, Math.max(0, pageCount - 1));
  const pageOffset = pageIndex * GALLERY_PAGE_SIZE;
  const pageItems = useMemo(
    () => visibleItems.slice(pageOffset, pageOffset + GALLERY_PAGE_SIZE),
    [visibleItems, pageOffset],
  );
  const [revealedIndexes, setRevealedIndexes] = useState<Set<number>>(
    () => new Set(),
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const mounted = useMounted();
  const gridRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    setRevealedIndexes(new Set());
    const cards = Array.from(
      grid.querySelectorAll<HTMLButtonElement>(".gallery-frame"),
    );

    if (!("IntersectionObserver" in window)) {
      setRevealedIndexes(
        new Set(cards.map((card) => Number(card.dataset.index))),
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number(
            (entry.target as HTMLButtonElement).dataset.index,
          );
          setRevealedIndexes((current) => {
            if (current.has(index)) return current;
            const next = new Set(current);
            next.add(index);
            return next;
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "40px 0px" },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [pageItems]);

  const effectiveSelectedIndex =
    selectedIndex !== null && visibleItems[selectedIndex] ? selectedIndex : null;
  const selectedItem =
    effectiveSelectedIndex === null
      ? null
      : visibleItems[effectiveSelectedIndex] ?? null;

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(nextPage, pageCount - 1));
    if (clamped === pageIndex) return;
    setCurrentPage(clamped);
    scrollSmoothTo(".gallery-content", 72);
  };

  useEffect(() => {
    if (effectiveSelectedIndex === null) {
      triggerButtonRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex(
          (current) =>
            current === null
              ? current
              : (current - 1 + visibleItems.length) % visibleItems.length,
        );
      } else if (event.key === "ArrowRight") {
        setSelectedIndex(
          (current) =>
            current === null
              ? current
              : (current + 1) % visibleItems.length,
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [effectiveSelectedIndex, visibleItems.length]);

  return (
    <div className="gallery-page">
      <header className="gallery-hero">
        <div className="gallery-hero-copy">
          <h1>DOKUMENTASI STARBUD</h1>
          <p className="gallery-hero-description">
            Lebih dari sekadar tempat menikmati kopi, Warkop Starbud menjadi
            ruang untuk bertemu, berbagi cerita, dan menciptakan kebersamaan
            dalam suasana santai.
          </p>
        </div>
        <svg
          className="gallery-hero-wave"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 8C170 62 350 72 535 40C710 10 840 12 1010 35C1185 60 1300 42 1440 0V120H0V8Z" />
        </svg>
      </header>

      <section className="gallery-content" aria-label="Dokumentasi suasana Starbud">
        <div className="gallery-grid" ref={gridRef}>
          {pageItems.map((g, index) => {
            const galleryIndex = pageOffset + index;
            const title = g.title || "Dokumentasi Starbud";
            const storedAspect = g.aspect.replace(/\s/g, "");
            // New uploads default to 4/3, so vary only that default for masonry.
            const displayAspect =
              !storedAspect || storedAspect === "4/3"
                ? MASONRY_ASPECTS[galleryIndex % MASONRY_ASPECTS.length]
                : g.aspect;
            const style = {
              "--r": g.rotate || "0deg",
              "--a": displayAspect || "4 / 3",
              "--reveal-delay": `${(galleryIndex % 6) * 55}ms`,
            } as CSSProperties;

            return (
              <button
                key={g.id}
                type="button"
                className={`gallery-frame${revealedIndexes.has(galleryIndex) ? " is-revealed" : ""}`}
                data-index={galleryIndex}
                style={style}
                aria-label={`Buka foto: ${title}`}
                title={title}
                onClick={(event) => {
                  triggerButtonRef.current = event.currentTarget;
                  setSelectedIndex(galleryIndex);
                }}
              >
                <img src={g.src} alt={title} loading="lazy" decoding="async" />
              </button>
            );
          })}
        </div>
        {pageCount > 1 ? (
          <nav className="gallery-pagination" aria-label="Navigasi halaman galeri">
            <span className="gallery-pagination-status" aria-live="polite">
              Menampilkan {pageOffset + 1}–
              {Math.min(pageOffset + GALLERY_PAGE_SIZE, visibleItems.length)}{" "}
              dari {visibleItems.length} foto
            </span>
            <div className="gallery-pagination-controls">
              <button
                type="button"
                className="gallery-page-nav"
                aria-label="Halaman sebelumnya"
                disabled={pageIndex === 0}
                onClick={() => goToPage(pageIndex - 1)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div className="gallery-page-numbers" role="group" aria-label="Pilih halaman">
                {Array.from({ length: pageCount }, (_, idx) => {
                  const isCurrent = idx === pageIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`gallery-page-num${isCurrent ? " is-active" : ""}`}
                      aria-label={`Halaman ${idx + 1}`}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => goToPage(idx)}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="gallery-page-nav"
                aria-label="Halaman berikutnya"
                disabled={pageIndex >= pageCount - 1}
                onClick={() => goToPage(pageIndex + 1)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </nav>
        ) : null}
      </section>

      {mounted
        ? createPortal(
            <div
              className={`gallery-lightbox${selectedItem ? " is-open" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              aria-hidden={!selectedItem}
              onClick={() => setSelectedIndex(null)}
            >
              <div
                className="gallery-lightbox-panel"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  ref={closeButtonRef}
                  className="gallery-lightbox-close"
                  type="button"
                  aria-label="Tutup pratinjau"
                  onClick={() => setSelectedIndex(null)}
                >
                  <span aria-hidden="true">×</span>
                </button>
                {visibleItems.length > 1 ? (
                  <>
                    <button
                      className="gallery-lightbox-nav is-previous"
                      type="button"
                      aria-label="Lihat foto sebelumnya"
                      onClick={() =>
                        setSelectedIndex((current) =>
                          current === null
                            ? current
                            : (current - 1 + visibleItems.length) %
                              visibleItems.length,
                        )
                      }
                    >
                      <span aria-hidden="true">‹</span>
                    </button>
                    <button
                      className="gallery-lightbox-nav is-next"
                      type="button"
                      aria-label="Lihat foto berikutnya"
                      onClick={() =>
                        setSelectedIndex((current) =>
                          current === null
                            ? current
                            : (current + 1) % visibleItems.length,
                        )
                      }
                    >
                      <span aria-hidden="true">›</span>
                    </button>
                  </>
                ) : null}
                {selectedItem ? (
                  <>
                    <img
                      className="gallery-lightbox-image"
                      src={selectedItem.src}
                      alt={selectedItem.title || "Dokumentasi Starbud"}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="gallery-lightbox-caption">
                      <span>{selectedItem.title || "Dokumentasi Starbud"}</span>
                      <span>
                        {effectiveSelectedIndex !== null ? effectiveSelectedIndex + 1 : 0} /{" "}
                        {visibleItems.length}
                      </span>
                    </div>
                  </>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
