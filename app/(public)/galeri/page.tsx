"use client";

import type { CSSProperties } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { GALLERY_ITEMS, IMAGES } from "@/lib/data";
import { useGallerySettings } from "@/lib/storage";

export default function GaleriPage() {
  const gallerySettings = useGallerySettings();
  const { openLightbox } = usePublicShell();

  const visibleItems = GALLERY_ITEMS.filter(
    (item) => gallerySettings[`o${item.index}`] !== 0,
  );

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
            const customTitle = gallerySettings[`t${g.index}`];
            const title =
              typeof customTitle === "string" && customTitle.trim()
                ? customTitle
                : g.title;
            const style = {
              "--r": g.rotate,
              "--a": g.aspect,
            } as CSSProperties;

            return (
              <button
                key={g.key}
                type="button"
                className="gallery-frame"
                style={style}
                aria-label={`Buka foto: ${title}`}
                title={title}
                onClick={() => openLightbox(IMAGES[g.key])}
              >
                <img src={IMAGES[g.key]} alt={title} />
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
