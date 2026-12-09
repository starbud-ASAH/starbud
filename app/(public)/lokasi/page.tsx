"use client";

import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

function formatBrandTitle(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return "Starbud";
  if (cleaned === cleaned.toUpperCase()) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  }
  return cleaned;
}

function getFacilityIcon(name: string) {
  const key = name.toLowerCase();

  if (key.includes("wifi") || key.includes("internet")) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 13a10 10 0 0 1 14 0" />
        <path d="M8.5 16.5a5 5 0 0 1 7 0" />
        <path d="M2 8.82a15 15 0 0 1 20 0" />
        <line x1="12" x2="12.01" y1="20" y2="20" />
      </svg>
    );
  }

  if (
    key.includes("duduk") ||
    key.includes("kursi") ||
    key.includes("bale") ||
    key.includes("sofa") ||
    key.includes("nyaman")
  ) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" />
        <path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z" />
        <path d="M5 18v2" />
        <path d="M19 18v2" />
      </svg>
    );
  }

  if (
    key.includes("colokan") ||
    key.includes("listrik") ||
    key.includes("stopkontak") ||
    key.includes("daya")
  ) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22v-5" />
        <path d="M9 8V2" />
        <path d="M15 8V2" />
        <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
      </svg>
    );
  }

  if (
    key.includes("ac") ||
    key.includes("sejuk") ||
    key.includes("dingin") ||
    key.includes("udara")
  ) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="2" x2="22" y1="12" y2="12" />
        <line x1="12" x2="12" y1="2" y2="22" />
        <path d="m20 16-4-4 4-4" />
        <path d="m4 8 4 4-4 4" />
        <path d="m16 4-4 4-4-4" />
        <path d="m8 20 4-4 4 4" />
      </svg>
    );
  }

  if (
    key.includes("toilet") ||
    key.includes("kamar mandi") ||
    key === "wc"
  ) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 4h10v7H5z" />
        <path d="M4 11h16l-1 3a7 7 0 0 1-7 5h-1a7 7 0 0 1-7-5l0-3Z" />
        <path d="M12 19v2m-3 0h6" />
      </svg>
    );
  }

  if (key.includes("parkir")) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="3" />
        <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function LokasiPage() {
  usePublicScrollAnimations();

  const settings = useSiteSettings();

  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const tagline = settings.g2 ?? DEFAULT_SITE_SETTINGS.g2;
  const address = settings.l1 ?? DEFAULT_SITE_SETTINGS.l1;
  const patokan = settings.l2 ?? DEFAULT_SITE_SETTINGS.l2;
  const coords = settings.l3 ?? DEFAULT_SITE_SETTINGS.l3;
  const hoursSummary = settings.h4 ?? DEFAULT_SITE_SETTINGS.h4;
  const monThu = settings.l4 ?? DEFAULT_SITE_SETTINGS.l4;
  const fri = settings.l5 ?? DEFAULT_SITE_SETTINGS.l5;
  const weekend = settings.l6 ?? DEFAULT_SITE_SETTINGS.l6;
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const facilitiesRaw = settings.l8 ?? DEFAULT_SITE_SETTINGS.l8;
  const mapsUrl = settings.g7 ?? DEFAULT_SITE_SETTINGS.g7;

  const facilityNames = facilitiesRaw
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((name) =>
      name.toLowerCase() === "musholla bersih" ? "Toilet" : name,
    );

  const taglineParts = tagline
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  const areaName = taglineParts[0] || "Citra Niaga";
  const cityName = taglineParts[1] || "Samarinda";
  const pinLabel = `${formatBrandTitle(brand)} – ${areaName}`;

  const googleMapsHref =
    mapsUrl.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      coords.trim() || address.trim(),
    )}`;

  const displayHours =
    monThu === fri && fri === weekend
      ? monThu
      : hoursSummary.trim() || monThu;

  const locationTooltip = `${address}${patokan ? ` — ${patokan}` : ""}`;

  return (
    <div className="loc-page">
      <div className="loc-container">
        {/* ─── HERO SECTION ─── */}
        <header className="loc-hero">
          <div className="loc-badge">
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
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>Lokasi &amp; Info</span>
          </div>
          <h1 className="loc-title">Temukan Starbud</h1>
          <p className="loc-subtitle">
            Kunjungi gerai kami di berbagai lokasi strategis, atau dapatkan
            informasi lebih lanjut tentang layanan kami di bawah ini.
          </p>
        </header>

        {/* ─── BAGIAN LOKASI DAN FASILITAS ─── */}
        <section className="loc-top-grid" aria-label="Peta lokasi dan fasilitas">
          {/* Kolom Kiri: Card Peta Lokasi */}
          <div className="loc-map-card">
            <svg
              className="loc-map-art"
              viewBox="0 0 600 400"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              {/* Background cream map surface */}
              <rect width="600" height="400" fill="#ECEAE2" />

              {/* Subtle district block */}
              <rect
                x="306"
                y="24"
                width="268"
                height="168"
                rx="4"
                fill="#E4E2D9"
              />

              {/* Soft pastel green park areas */}
              <path
                d="M 42 28 C 82 20, 128 52, 118 98 C 108 140, 56 144, 34 114 C 14 86, 12 36, 42 28 Z"
                fill="#BBD4B6"
              />
              <path
                d="M 468 232 C 514 218, 564 246, 558 300 C 552 346, 494 360, 462 328 C 436 302, 434 244, 468 232 Z"
                fill="#BBD4B6"
              />

              {/* Soft light-blue river paths */}
              <path
                d="M -20 356 C 95 278, 225 224, 382 208 C 478 198, 558 176, 624 148"
                fill="none"
                stroke="#9BC7EC"
                strokeWidth="36"
                strokeLinecap="round"
              />
              <path
                d="M 148 -18 C 154 78, 174 156, 206 232"
                fill="none"
                stroke="#9BC7EC"
                strokeWidth="22"
                strokeLinecap="round"
              />

              {/* Clean white road lines */}
              <path
                d="M -10 156 L 610 132"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <path
                d="M 274 -10 L 298 410"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <path
                d="M 116 112 L 424 228"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
              />
              <path
                d="M 152 248 L 494 328"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
              />
            </svg>

            <span className="loc-map-city" aria-hidden="true">
              {cityName}
            </span>

            {/* Floating marker */}
            <a
              href={googleMapsHref}
              target="_blank"
              rel="noreferrer"
              className="loc-map-pin"
              title={locationTooltip}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="#D64033"
                stroke="#ffffff"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z" />
                <circle cx="12" cy="9" r="2.6" fill="#ffffff" stroke="none" />
              </svg>
              <span>{pinLabel}</span>
            </a>

            {/* Tombol Buka di Google Maps (kiri bawah) */}
            <a
              href={googleMapsHref}
              target="_blank"
              rel="noreferrer"
              className="loc-map-btn"
              title={locationTooltip}
            >
              <svg
                width="13"
                height="13"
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
              <span>Buka di Google Maps</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          {/* Kolom Kanan: Card Fasilitas */}
          <div className="loc-fac-card">
            <p className="loc-fac-desc">
              Nikmati pengalaman ngopi yang lebih nyaman dengan fasilitas
              lengkap kami.
            </p>
            <div className="loc-fac-grid">
              {facilityNames.map((name) => (
                <div key={name} className="loc-fac-item">
                  <div className="loc-fac-icon">{getFacilityIcon(name)}</div>
                  <div className="loc-fac-label">{name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── JAM OPERASIONAL DAN RESERVASI ─── */}
        <section
          className="loc-bottom-grid"
          aria-label="Jam operasional dan reservasi"
        >
          {/* Card Kiri: Jam Operasional */}
          <div className="loc-hours-card">
            <div className="loc-hours-head">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
              <h2>Jam Operasional</h2>
            </div>

            <div className="loc-hours-row">
              <span className="loc-hours-days">Senin — Minggu</span>
              <span className="loc-hours-sep" aria-hidden="true" />
              <span className="loc-hours-time">{displayHours}</span>
            </div>
          </div>

          {/* Card Kanan: Tanya & Reservasi */}
          <div className="loc-res-card">
            <div>
              <div className="loc-res-label">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>Tanya &amp; Reservasi</span>
              </div>
              <h2 className="loc-res-title">Ada Rencana Rombongan?</h2>
              <p className="loc-res-desc">
                Konfirmasi meja agar semua lebih nyaman saat berkunjung bersama.
              </p>
            </div>

            <a
              className="loc-wa-btn"
              href={waHref(phone)}
              target="_blank"
              rel="noreferrer"
            >
              <span className="loc-wa-btn-left">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>WhatsApp Owner</span>
              </span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
