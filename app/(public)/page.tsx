"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { NewsCard } from "@/components/public/NewsCard";
import { usePublishedNews } from "@/components/public/usePublishedNews";
import { usePublicShell } from "@/components/public/PublicShellContext";
import {
  DEFAULT_SITE_SETTINGS,
  GALLERY_ITEMS,
  getMenuImageSrc,
  getMenuStartingPrice,
  getMenuVariantGroups,
  IMAGES,
} from "@/lib/data";
import {
  useGalleryItems,
  useMenuItems,
  usePromo,
  useSiteSettings,
  type GalleryRecord,
} from "@/lib/storage";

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

const FEATURED_ORDER: Record<string, number> = {
  h: 0,
  g: 1,
  c: 2,
  d: 3,
};

function formatMenuMeta(tagString: string): string {
  const parts = tagString
    .split("#")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) =>
      p
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\//g, " / ")
        .toUpperCase(),
    );
  return parts.join(" · ");
}

export default function HomePage() {
  usePublicScrollAnimations();

  const menu = useMenuItems();
  const settings = useSiteSettings();
  const promo = usePromo();
  const galleryItems = useGalleryItems();
  const { items: newsItems, loading: newsLoading, hasError: newsHasError } =
    usePublishedNews();
  const { openLightbox } = usePublicShell();
  const [promoOpen, setPromoOpen] = useState(false);

  useEffect(() => {
    if (!promoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPromoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [promoOpen]);

  const noEmDash = (value: string) => value.replace(/\s*—\s*/g, " - ");
  const h1 = noEmDash(settings.h1 ?? DEFAULT_SITE_SETTINGS.h1);
  const h2 = noEmDash(settings.h2 ?? DEFAULT_SITE_SETTINGS.h2);
  const h3 = noEmDash(settings.h3 ?? DEFAULT_SITE_SETTINGS.h3);
  const h4 = noEmDash(settings.h4 ?? DEFAULT_SITE_SETTINGS.h4);
  const h5 = noEmDash(settings.h5 ?? DEFAULT_SITE_SETTINGS.h5);
  const h6 = noEmDash(settings.h6 ?? DEFAULT_SITE_SETTINGS.h6);
  const h7 = noEmDash(settings.h7 ?? DEFAULT_SITE_SETTINGS.h7);
  const h8 = noEmDash(settings.h8 ?? DEFAULT_SITE_SETTINGS.h8);
  const h9 =
    settings.h9 &&
    settings.h9 !== "/images/hero-bg.jpg" &&
    settings.h9 !== "/images/hero-bg.webp"
      ? settings.h9
      : IMAGES.heroSplash;
  const h10 = settings.h10 ?? DEFAULT_SITE_SETTINGS.h10;

  const activeItems = menu.filter((m) => m.on);
  const featured = activeItems
    .filter((m) => m.fav)
    .slice(0, 4)
    .sort(
      (a, b) =>
        (FEATURED_ORDER[a.i] ?? 99) - (FEATURED_ORDER[b.i] ?? 99),
    );

  const gallery = galleryItems.length ? galleryItems : FALLBACK_GALLERY;
  const visibleGallery = gallery.filter((item) => item.aktif);
  const pickGallery = (preferredIdx: number, fallbackPos: number) =>
    visibleGallery.find((g) => g.urutan === preferredIdx) ??
    visibleGallery[fallbackPos] ??
    gallery[fallbackPos] ??
    FALLBACK_GALLERY[fallbackPos];

  const galLead = pickGallery(3, 0);
  const galTop = pickGallery(6, 1);
  const galBottom = pickGallery(9, 2);

  const visibleNews = newsItems.slice(0, 4);

  return (
    <>
      {/* ─── 1. HERO SECTION ─── */}
      <section className="home-hero">
        <div className="w home-hero-inner">
          <h1 className="home-hero-title">{h1}</h1>

          <div className="home-hero-copy">
            {h2 ? <p className="home-hero-lead">{h2}</p> : null}
            {h3 ? <p className="home-hero-description">{h3}</p> : null}
          </div>

          <div className="home-hero-media">
            <img
              src={h9}
              alt="Secangkir kopi Starbud dengan percikan kopi dan biji kopi melayang"
              className="home-hero-img"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <div className="home-hero-meta">
            <div className="home-hero-meta-item">
              <span className="home-hero-meta-label">Jam Operasional</span>
              <strong className="home-hero-meta-val">{h4}</strong>
            </div>
            <div className="home-hero-meta-item right">
              <span className="home-hero-meta-label upper">LOKASI WARKOP</span>
              <strong className="home-hero-meta-val">{h5}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CREAM EDITORIAL SECTIONS ─── */}
      <section className="home-cream-band">
        <div className="w">
          {/* ─── 2. CERITA STARBUD ─── */}
          <div className="home-story-grid">
            <div className="home-story-copy">
              <div className="home-eyebrow-line">
                <span>Filosofi &amp; Proses Seduh</span>
              </div>
              <h2 className="home-story-title">{h6}</h2>
              <p className="home-story-desc">{h7}</p>
              <Link href="/cerita" className="home-story-pill">
                {h8}
              </Link>
            </div>
            <div className="home-story-media">
              <img
                src={h10}
                alt="Proses sangrai kopi di wajan kayu bakar Starbud"
                className="home-story-img"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          {/* ─── 3. MENU ANDALAN ─── */}
          <div className="home-menu-sec">
            <div className="home-menu-head">
              <div className="home-menu-kicker">Pilihan Utama Pelanggan</div>
              <h2 className="home-menu-title">Menu Andalan</h2>
              <Link className="home-menu-all" href="/menu">
                Buka seluruh menu ({activeItems.length} varian) →
              </Link>
            </div>

            <div className="home-menu-grid">
              {featured.map((m) => {
                const metaLabel = formatMenuMeta(m.t);
                return (
                  <article key={m.id} className="home-mc">
                    <div className="home-mc-thumb">
                      <img src={getMenuImageSrc(m)} alt={m.n} loading="lazy" decoding="async" />
                    </div>
                    <h3 className="home-mc-name">{m.n}</h3>
                    <p className="home-mc-desc">{m.d}</p>
                    {metaLabel ? (
                      <div className="home-mc-meta">{metaLabel}</div>
                    ) : null}
                    <div className="home-mc-price">
                      {getMenuVariantGroups(m).length ? "Mulai " : ""}
                      Rp{getMenuStartingPrice(m).toLocaleString("id-ID")}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {promo.aktif ? (
            <div
              className="home-promo-banner"
              style={{
                backgroundImage: `url(${promo.bannerUrl || IMAGES.g2})`,
              }}
            >
              <div className="home-promo-top">
                <div className="home-promo-badge">
                  <span className="home-promo-word">{promo.badge}</span>
                  <span className="home-promo-pct">{promo.diskon}</span>
                </div>
                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-promo-btn"
                  onClick={() => setPromoOpen(true)}
                >
                  Lihat info lebih lanjut
                </button>
              </div>
              <div className="home-promo-bottom">
                <h3 className="home-promo-title">{promo.judul}</h3>
                <p className="home-promo-sub">{promo.deskripsi}</p>
              </div>
            </div>
          ) : null}

          <section
            className="home-news-section"
            id="berita-update"
            aria-labelledby="home-news-title"
          >
            <div className="home-news-heading">
              <h2 className="home-news-title" id="home-news-title">
                Berita Starbud
              </h2>
            </div>

            {newsHasError ? (
              <p className="news-state-message" role="alert">
                Berita belum dapat dimuat. Silakan coba lagi nanti.
              </p>
            ) : newsLoading && newsItems.length === 0 ? (
              <p className="news-state-message" role="status">
                Memuat berita…
              </p>
            ) : visibleNews.length ? (
              <div className="home-news-grid" data-count={visibleNews.length}>
                {visibleNews.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <p className="news-state-message">
                Belum ada berita yang dipublikasikan.
              </p>
            )}
          </section>

          {/* ─── 5. GALERI STARBUD ─── */}
          <div className="home-gallery-sec">
            <div className="home-gallery-head">
              <div className="home-gallery-head-left">
                <h2 className="home-gallery-title">Galeri Starbud</h2>
                <p className="home-gallery-desc">
                  Intip suasana kedai, pengunjung setia kopi, dan berbagai
                  aktivitas di Starbud. Mulai dari sangrai tradisional hingga
                  penyajian kopi berkualitas.
                </p>
              </div>
              <div className="home-gallery-head-right">
                <Link href="/galeri" className="home-gallery-btn">
                  Jelajahi Semua Galeri →
                </Link>
              </div>
            </div>

            <div className="home-gallery-bento">
              <button
                suppressHydrationWarning
                type="button"
                className="home-gallery-card featured"
                onClick={() => openLightbox(galLead.src)}
                aria-label={`Perbesar foto ${galLead.title || "Meja Panjang & Sudut Kehangatan"}`}
              >
                <img
                  src={galLead.src}
                  alt={galLead.title || "Meja Panjang & Sudut Kehangatan"}
                  loading="lazy"
                  decoding="async"
                />
                <div className="home-gallery-overlay">
                  <span className="home-gallery-tag">SUASANA KEDAI</span>
                  <strong className="home-gallery-cap-lg">
                    {galLead.title || "Meja Panjang & Sudut Kehangatan"}
                  </strong>
                </div>
              </button>

              <div className="home-gallery-stack">
                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-gallery-card"
                  onClick={() => openLightbox(galTop.src)}
                  aria-label={`Perbesar foto ${galTop.title}`}
                >
                  <img src={galTop.src} alt={galTop.title} loading="lazy" decoding="async" />
                </button>

                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-gallery-card"
                  onClick={() => openLightbox(galBottom.src)}
                  aria-label={`Perbesar foto ${galBottom.title}`}
                >
                  <img src={galBottom.src} alt={galBottom.title} loading="lazy" decoding="async" />
                  <div className="home-gallery-overlay compact">
                    <span className="home-gallery-cap-sm">
                      {galBottom.title || "Ruang Pertemuan & Obrolan Tanpa Sekat"}
                    </span>
                    <span className="home-gallery-time">
                      {galBottom.time || "21.00 WITA"}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── MODAL INFO PROMO ─── */}
      {promoOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="home-promo-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="promo-modal-title"
              onClick={() => setPromoOpen(false)}
            >
              <div
                className="home-promo-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="home-promo-modal-head">
                  <span className="home-promo-modal-kicker">
                    {promo.badge} SPESIAL {promo.diskon}
                  </span>
                  <button
                    suppressHydrationWarning
                    type="button"
                    className="home-promo-modal-close"
                    onClick={() => setPromoOpen(false)}
                    aria-label="Tutup detail promo"
                  >
                    ✕
                  </button>
                </div>
                <h3 id="promo-modal-title" className="home-promo-modal-title">
                  {promo.judul}
                </h3>
                <p className="home-promo-modal-desc">{promo.deskripsi}</p>
                {promo.kode ? (
                  <div className="home-promo-modal-code">
                    <span>KODE PROMO DI KASIR</span>
                    <b>{promo.kode}</b>
                  </div>
                ) : null}
                <p className="home-promo-modal-note">
                  {promo.catatan ||
                    `Berlaku setiap hari selama jam operasional (${h4}). Tunjukkan tampilan ini saat memesan di kedai.`}
                </p>
                <div className="home-promo-modal-actions">
                  <Link
                    href="/menu"
                    className="home-promo-modal-cta"
                    onClick={() => setPromoOpen(false)}
                  >
                    Lihat Daftar Menu →
                  </Link>
                  <button
                    suppressHydrationWarning
                    type="button"
                    className="home-promo-modal-dismiss"
                    onClick={() => setPromoOpen(false)}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
