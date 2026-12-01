"use client";

import Link from "next/link";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { DEFAULT_SITE_SETTINGS, IMAGES, type ImageKey } from "@/lib/data";
import { useMenuItems, useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

const FEATURED_CUTOUTS: Partial<Record<ImageKey, string>> = {
  h: IMAGES.fav1,
  g: IMAGES.fav2,
  c: IMAGES.fav3,
  d: IMAGES.fav4,
};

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

function formatOpsHeadline(hours: string): string {
  const parts = hours.split(/—|-|–/);
  if (parts.length >= 2) {
    const closing = parts[parts.length - 1].trim();
    if (closing) {
      return `Saat Ini Warkop Buka Sampai Pukul ${closing}`;
    }
  }
  return `Saat Ini Warkop Buka ${hours}`;
}

export default function HomePage() {
  const menu = useMenuItems();
  const settings = useSiteSettings();
  const { openBot } = usePublicShell();

  const h4 = settings.h4 ?? DEFAULT_SITE_SETTINGS.h4;
  const h6 = settings.h6 ?? DEFAULT_SITE_SETTINGS.h6;
  const h7 = settings.h7 ?? DEFAULT_SITE_SETTINGS.h7;
  const h8 = settings.h8 ?? DEFAULT_SITE_SETTINGS.h8;
  const h9 =
    settings.h9 && settings.h9 !== "/images/hero-bg.jpg"
      ? settings.h9
      : IMAGES.heroSplash;

  const address = settings.l1 ?? DEFAULT_SITE_SETTINGS.l1;
  const coords = settings.l3 ?? DEFAULT_SITE_SETTINGS.l3;
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const mapsUrl = settings.g7 ?? DEFAULT_SITE_SETTINGS.g7;

  const activeItems = menu.filter((m) => m.on);
  const featured = activeItems
    .filter((m) => m.fav)
    .slice(0, 4)
    .sort(
      (a, b) =>
        (FEATURED_ORDER[a.i] ?? 99) - (FEATURED_ORDER[b.i] ?? 99),
    );

  const mapQuery = encodeURIComponent(coords.trim() || address.trim());

  return (
    <>
      {/* ─── 1. HERO SECTION ─── */}
      <section className="home-hero">
        <div className="home-hero-media">
          <img
            src={h9}
            alt="Secangkir kopi Starbud dengan percikan kopi dan biji kopi melayang"
            className="home-hero-img"
          />
        </div>
      </section>

      {/* ─── CREAM EDITORIAL SECTIONS ─── */}
      <section className="home-cream-band">
        <div className="w">
          {/* ─── 2. BAGIAN CERITA KOPI ─── */}
          <div className="home-story-grid">
            <div className="home-story-copy">
              <div className="home-eyebrow-line">
                <span>Filosofi &amp; Proses Seduh</span>
              </div>
              <h2 className="home-story-title">{h6}</h2>
              <p className="home-story-desc">{h7}</p>
              <Link href="/cerita" className="home-story-link">
                {h8}
              </Link>
            </div>
            <div className="home-story-media">
              <img
                src={IMAGES.wajan}
                alt="Proses sangrai kopi menggunakan kayu bakar"
                className="home-story-img"
              />
              <div className="home-story-cap">
                Proses sangrai kopi menggunakan kayu bakar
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
                const isTallGlass = m.i === "c";
                const metaLabel = formatMenuMeta(m.t);
                return (
                  <article key={m.id} className="home-mc">
                    <div
                      className={`home-mc-img-wrap ${isTallGlass ? "tall" : ""}`}
                    >
                      <img
                        src={FEATURED_CUTOUTS[m.i] ?? IMAGES[m.i] ?? IMAGES.a}
                        alt={m.n}
                      />
                    </div>
                    <h3 className="home-mc-name">{m.n}</h3>
                    <p className="home-mc-desc">{m.d}</p>
                    {metaLabel ? (
                      <div className="home-mc-meta">{metaLabel}</div>
                    ) : null}
                    <div className="home-mc-price">
                      <span>Rp</span>
                      <b>{m.p.toLocaleString("id-ID")}</b>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* ─── 4. BAGIAN REKOMENDASI AI ─── */}
          <div className="home-ai-banner">
            <div className="home-ai-copy">
              <h3>Bingung Mau Pilih Kopi Apa Malam Ini?</h3>
              <p>
                Tanya AI Rekomendasi Starbud! Beri tahu suasana hati, tingkat
                kantuk, atau preferensi manismu, asisten kami akan mencocokkan
                seduhan kayu bakar yang paling pas.
              </p>
            </div>
            <div className="home-ai-cta">
              <button
                type="button"
                className="home-ai-btn"
                onClick={() => openBot(true)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
                </svg>
                <span>BUKA CHATBOT AI</span>
              </button>
              <div className="home-ai-note">TERSEDIA 24 JAM NON-STOP</div>
            </div>
          </div>

          {/* ─── 5. BAGIAN LOKASI DAN INFORMASI KEDAI ─── */}
          <div className="home-ops-grid">
            <div className="home-ops-card">
              <div>
                <div className="home-ops-status">
                  <span className="home-ops-dot" />
                  <span>SEDANG BEROPERASI</span>
                </div>
                <h3 className="home-ops-title">{formatOpsHeadline(h4)}</h3>
                <p className="home-ops-desc">
                  Api arang masih menyala, air teko tembaga siap menuang seduhan
                  berikutnya. Silakan datang langsung tanpa reservasi.
                </p>
                <div className="home-ops-cap">
                  <span>KAPASITAS TEMPAT DUDUK:</span>
                  <b>TERSEDIA (BALE BAMBU &amp; KURSI KAYU)</b>
                </div>
              </div>
              <div className="home-ops-btns">
                <a
                  className="home-ops-btn primary"
                  href={waHref(phone)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>WHATSAPP KEDAI</span>
                </a>
                <Link className="home-ops-btn secondary" href="/lokasi">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>PETA LOKASI</span>
                </Link>
              </div>
            </div>

            <div
              className="home-map-card"
              style={{ backgroundImage: `url(${IMAGES.map})` }}
            >
              <iframe
                className="home-map-frame"
                title="Peta Lokasi Warkop Starbud"
                src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="home-map-overlay">
                <div className="home-map-info">
                  <div className="home-map-label">Titik Koordinat Kedai</div>
                  <div className="home-map-addr">{address}</div>
                  <div className="home-map-park">
                    PARKIR MOTOR LUAS &amp; AMAN · HALAMAN SAMPING
                  </div>
                </div>
                <a
                  className="home-map-nav"
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>BUKA NAVIGASI</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" x2="21" y1="14" y2="3" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
