"use client";

import type { CSSProperties } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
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

export default function GaleriPage() {
  const galleryItems = useGalleryItems();
  const { openLightbox } = usePublicShell();

  const items = galleryItems.length ? galleryItems : FALLBACK_GALLERY;
  const visibleItems = items.filter((item) => item.aktif);

  return (
    <>
      <header className="gallery-hero">
        <h1>DOKUMENTASI STARBUD</h1>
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
        <div className="gallery-grid">
          {visibleItems.map((g) => {
            const title = g.title || "Dokumentasi Starbud";
            const style = {
              "--r": g.rotate,
              "--a": g.aspect,
            } as CSSProperties;

            return (
              <button
                key={g.id}
                type="button"
                className="gallery-frame"
                style={style}
                aria-label={`Buka foto: ${title}`}
                title={title}
                onClick={() => openLightbox(g.src)}
              >
                <img src={g.src} alt={title} />
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
