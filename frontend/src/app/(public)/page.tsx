"use client";

import Link from "next/link";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { NewsCard } from "@/components/public/NewsCard";
import { usePublishedNews } from "@/components/public/usePublishedNews";
import ReflectiveMenuCard from "@/components/public/ReflectiveCard/ReflectiveMenuCard";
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

  const noEmDash = (value: string) => value.replace(/\s*—\s*/g, " - ");
  const h1 = noEmDash(settings.h1 ?? DEFAULT_SITE_SETTINGS.h1);
  const h2 = noEmDash(settings.h2 ?? "");
  const h3 = noEmDash(settings.h3 ?? "");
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
              <Link href="/cerita" className="home-cta-btn reflect-button">
                {h8}
              </Link>
            </div>
            <div className="home-story-media reflect-image">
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
            <div className="home-sec-head">
              <div className="home-sec-kicker">Pilihan Utama Pelanggan</div>
              <h2 className="home-sec-title">Menu Andalan</h2>
            </div>

            <div className="home-menu-grid">
              {featured.map((m) => {
                const metaLabel = formatMenuMeta(m.t);
                return (
                  <article key={m.id} className="home-mc">
                    <div className="home-mc-thumb">
                      <img src={getMenuImageSrc(m)} alt={m.n} loading="lazy" decoding="async" />
                    </div>
                    <ReflectiveMenuCard
                      className="home-mc-surface"
                      contentClassName="home-mc-content"
                      radius={10}
                      tiltStrength={9}
                    >
                      <h3 className="home-mc-name">{m.n}</h3>
                      <p className="home-mc-desc">{m.d}</p>
                      {metaLabel ? (
                        <div className="home-mc-meta">{metaLabel}</div>
                      ) : null}
                      <div className="home-mc-price">
                        {getMenuVariantGroups(m).length ? "Mulai " : ""}
                        Rp{getMenuStartingPrice(m).toLocaleString("id-ID")}
                      </div>
                    </ReflectiveMenuCard>
                  </article>
                );
              })}
            </div>

            <div className="home-sec-footer">
              <Link className="home-cta-btn reflect-button" href="/menu">
                Lihat Semua Menu
              </Link>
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
                  className="home-cta-btn is-light reflect-button"
                  onClick={() => setPromoOpen(true)}
                >
                  Detail Promo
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
            <div className="home-sec-head">
              <div className="home-sec-kicker">Kabar &amp; Cerita Terbaru</div>
              <h2 className="home-sec-title" id="home-news-title">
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

            <div className="home-sec-footer">
              <Link href="/berita" className="home-cta-btn reflect-button">
                Semua Berita
              </Link>
            </div>
          </section>

          {/* ─── 5. GALERI STARBUD ─── */}
          <div className="home-gallery-sec">
            <div className="home-sec-head">
              <div className="home-sec-kicker">Suasana Kedai</div>
              <h2 className="home-sec-title">Galeri Starbud</h2>
              <p className="home-sec-desc">
                Lihat suasana dan aktivitas di Warkop Starbud.
              </p>
            </div>

            <div className="home-gallery-bento">
              <button
                suppressHydrationWarning
                type="button"
                className="home-gallery-card featured reflect-image"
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
                  className="home-gallery-card reflect-image"
                  onClick={() => openLightbox(galTop.src)}
                  aria-label={`Perbesar foto ${galTop.title}`}
                >
                  <img src={galTop.src} alt={galTop.title} loading="lazy" decoding="async" />
                </button>

                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-gallery-card reflect-image"
                  onClick={() => openLightbox(galBottom.src)}
                  aria-label={`Perbesar foto ${galBottom.title}`}
                >
                  <img src={galBottom.src} alt={galBottom.title} loading="lazy" decoding="async" />
                  <div className="home-gallery-overlay compact">
                    <span className="home-gallery-cap-sm">
                      {galBottom.title || "Ruang Pertemuan & Obrolan Tanpa Sekat"}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            <div className="home-sec-footer">
              <Link href="/galeri" className="home-cta-btn reflect-button">
                Semua Galeri
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── MODAL INFO PROMO (Radix UI Dialog) ─── */}
      <Dialog.Root open={promoOpen} onOpenChange={setPromoOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="home-promo-modal-backdrop" />
          <Dialog.Content
            className="home-promo-modal"
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 101,
              width: "calc(100% - 40px)",
            }}
          >
            <div className="home-promo-modal-head">
              <span className="home-promo-modal-kicker">
                {promo.badge} SPESIAL {promo.diskon}
              </span>
              <Dialog.Close asChild>
                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-promo-modal-close"
                  aria-label="Tutup detail promo"
                >
                  ✕
                </button>
              </Dialog.Close>
            </div>
            <Dialog.Title className="home-promo-modal-title">
              {promo.judul}
            </Dialog.Title>
            <Dialog.Description className="home-promo-modal-desc">
              {promo.deskripsi}
            </Dialog.Description>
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
                className="home-promo-modal-cta reflect-button"
                onClick={() => setPromoOpen(false)}
              >
                Lihat Daftar Menu
              </Link>
              <Dialog.Close asChild>
                <button
                  suppressHydrationWarning
                  type="button"
                  className="home-promo-modal-dismiss reflect-button"
                >
                  Tutup
                </button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
