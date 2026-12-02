"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
import {
  DEFAULT_SITE_SETTINGS,
  GALLERY_ITEMS,
  getMenuImageSrc,
  IMAGES,
} from "@/lib/data";
import {
  useGallerySettings,
  useMenuItems,
  useSiteSettings,
} from "@/lib/storage";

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
  const menu = useMenuItems();
  const settings = useSiteSettings();
  const gallerySettings = useGallerySettings();
  const { openLightbox } = usePublicShell();
  const [promoOpen, setPromoOpen] = useState(false);

  useEffect(() => {
    if (!promoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPromoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [promoOpen]);

  const h1 = settings.h1 ?? DEFAULT_SITE_SETTINGS.h1;
  const h4 = settings.h4 ?? DEFAULT_SITE_SETTINGS.h4;
  const h5 = settings.h5 ?? DEFAULT_SITE_SETTINGS.h5;
  const h6 = settings.h6 ?? DEFAULT_SITE_SETTINGS.h6;
  const h7 = settings.h7 ?? DEFAULT_SITE_SETTINGS.h7;
  const h8 = settings.h8 ?? DEFAULT_SITE_SETTINGS.h8;
  const h9 =
    settings.h9 && settings.h9 !== "/images/hero-bg.jpg"
      ? settings.h9
      : IMAGES.heroSplash;

  const activeItems = menu.filter((m) => m.on);
  const featured = activeItems
    .filter((m) => m.fav)
    .slice(0, 4)
    .sort(
      (a, b) =>
        (FEATURED_ORDER[a.i] ?? 99) - (FEATURED_ORDER[b.i] ?? 99),
    );

  const visibleGallery = GALLERY_ITEMS.filter(
    (item) => gallerySettings[`o${item.index}`] !== 0,
  );
  const pickGallery = (preferredIdx: number, fallbackPos: number) =>
    visibleGallery.find((g) => g.index === preferredIdx) ??
    visibleGallery[fallbackPos] ??
    GALLERY_ITEMS[fallbackPos];

  const galLead = pickGallery(3, 0);
  const galTop = pickGallery(6, 1);
  const galBottom = pickGallery(9, 2);

  const getGalleryTitle = (item: (typeof GALLERY_ITEMS)[number], fallback: string) => {
    const custom = gallerySettings[`t${item.index}`];
    return typeof custom === "string" && custom.trim() ? custom : fallback;
  };

  return (
    <>
      {/* ─── 1. HERO SECTION ─── */}
      <section className="home-hero">
        <div className="w home-hero-inner">
          <h1 className="home-hero-title">{h1}</h1>

          <div className="home-hero-media">
            <img
              src={h9}
              alt="Secangkir kopi Starbud dengan percikan kopi dan biji kopi melayang"
              className="home-hero-img"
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
                src={IMAGES.wajan}
                alt="Proses sangrai kopi di wajan kayu bakar Starbud"
                className="home-story-img"
              />
              <div className="home-story-cap">
                Proses sangrai kopi di wajan kayu bakar Starbud
              </div>
            </div>
          </div>

          {/* ─── 3. MENU ANDALAN ─── */}
          <div className="home-menu-sec">
            <div className="home-menu-head">
              <div className="home-menu-kicker">PILIHAN UTAMA PELANGGAN</div>
              <h2 className="home-menu-title">MENU ANDALAN</h2>
              <Link className="home-menu-all" href="/menu">
                BUKA SELURUH MENU ({activeItems.length} VARIAN) →
              </Link>
            </div>

            <div className="home-menu-grid">
              {featured.map((m) => {
                const metaLabel = formatMenuMeta(m.t);
                return (
                  <article key={m.id} className="home-mc">
                    <div className="home-mc-thumb">
                      <img src={getMenuImageSrc(m)} alt={m.n} />
                    </div>
                    <h3 className="home-mc-name">{m.n}</h3>
                    <p className="home-mc-desc">{m.d}</p>
                    {metaLabel ? (
                      <div className="home-mc-meta">{metaLabel}</div>
                    ) : null}
                    <div className="home-mc-price">
                      Rp{m.p.toLocaleString("id-ID")}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* ─── 4. BANNER PROMO 5% ─── */}
          <div
            className="home-promo-banner"
            style={{ backgroundImage: `url(${IMAGES.g2})` }}
          >
            <div className="home-promo-top">
              <div className="home-promo-badge">
                <span className="home-promo-word">PROMO</span>
                <span className="home-promo-pct">5%</span>
              </div>
              <button
                type="button"
                className="home-promo-btn"
                onClick={() => setPromoOpen(true)}
              >
                Lihat info lebih lanjut
              </button>
            </div>
            <div className="home-promo-bottom">
              <h3 className="home-promo-title">Ngopi Asyik, Harga Menarik.</h3>
              <p className="home-promo-sub">
                Nikmati potongan spesial hari ini untuk setiap seduhan kopi kayu
                bakar dan kudapan hangat di kedai.
              </p>
            </div>
          </div>

          {/* ─── 5. GALERI STARBUD ─── */}
          <div className="home-gallery-sec">
            <div className="home-gallery-head">
              <div className="home-gallery-head-left">
                <span className="home-gallery-bar" aria-hidden="true" />
                <h2 className="home-gallery-title">GALERI STARBUD</h2>
                <p className="home-gallery-desc">
                  Intip suasana kedai, pengunjung setia kopi, dan berbagai
                  aktivitas di Starbud. Mulai dari sangrai tradisional hingga
                  penyajian kopi berkualitas.
                </p>
              </div>
              <div className="home-gallery-head-right">
                <span className="home-gallery-bar right" aria-hidden="true" />
                <Link href="/galeri" className="home-gallery-btn">
                  Jelajahi Semua Galeri →
                </Link>
              </div>
            </div>

            <div className="home-gallery-bento">
              <button
                type="button"
                className="home-gallery-card featured"
                onClick={() => openLightbox(IMAGES[galLead.key])}
                aria-label={`Perbesar foto ${getGalleryTitle(galLead, "Meja Panjang & Sudut Kehangatan")}`}
              >
                <img
                  src={IMAGES[galLead.key]}
                  alt={getGalleryTitle(galLead, "Meja Panjang & Sudut Kehangatan")}
                />
                <div className="home-gallery-overlay">
                  <span className="home-gallery-tag">SUASANA KEDAI</span>
                  <strong className="home-gallery-cap-lg">
                    {getGalleryTitle(galLead, "Meja Panjang & Sudut Kehangatan")}
                  </strong>
                </div>
              </button>

              <div className="home-gallery-stack">
                <button
                  type="button"
                  className="home-gallery-card"
                  onClick={() => openLightbox(IMAGES[galTop.key])}
                  aria-label={`Perbesar foto ${getGalleryTitle(galTop, galTop.title)}`}
                >
                  <img
                    src={IMAGES[galTop.key]}
                    alt={getGalleryTitle(galTop, galTop.title)}
                  />
                </button>

                <button
                  type="button"
                  className="home-gallery-card"
                  onClick={() => openLightbox(IMAGES[galBottom.key])}
                  aria-label={`Perbesar foto ${getGalleryTitle(galBottom, galBottom.title)}`}
                >
                  <img
                    src={IMAGES[galBottom.key]}
                    alt={getGalleryTitle(galBottom, galBottom.title)}
                  />
                  <div className="home-gallery-overlay compact">
                    <span className="home-gallery-cap-sm">
                      {getGalleryTitle(
                        galBottom,
                        "Ruang Pertemuan & Obrolan Tanpa Sekat",
                      )}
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
      {promoOpen ? (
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
              <span className="home-promo-modal-kicker">PROMO SPESIAL 5%</span>
              <button
                type="button"
                className="home-promo-modal-close"
                onClick={() => setPromoOpen(false)}
                aria-label="Tutup detail promo"
              >
                ✕
              </button>
            </div>
            <h3 id="promo-modal-title" className="home-promo-modal-title">
              Ngopi Asyik, Harga Menarik.
            </h3>
            <p className="home-promo-modal-desc">
              Dapatkan potongan langsung <strong>5%</strong> untuk seluruh menu
              kopi kayu bakar, minuman segar, dan kudapan di Warkop Starbud
              Citra Niaga.
            </p>
            <div className="home-promo-modal-code">
              <span>KODE PROMO DI KASIR</span>
              <b>STARBUD5</b>
            </div>
            <p className="home-promo-modal-note">
              Berlaku setiap hari selama jam operasional ({h4}). Tunjukkan
              tampilan ini saat memesan di kedai.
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
                type="button"
                className="home-promo-modal-dismiss"
                onClick={() => setPromoOpen(false)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
