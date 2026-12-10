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
        width="16"
        height="16"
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
        width="16"
        height="16"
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
        width="16"
        height="16"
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
        width="16"
        height="16"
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
        width="16"
        height="16"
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
        width="16"
        height="16"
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
      width="16"
      height="16"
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
  const address = settings.l1 ?? DEFAULT_SITE_SETTINGS.l1;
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

  const googleMapsHref =
    mapsUrl.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      coords.trim() || address.trim(),
    )}`;
  const mapsLocationUrl = new URL(googleMapsHref, "https://maps.google.com");
  const mapsQuery =
    mapsLocationUrl.searchParams.get("q")?.trim() ||
    mapsLocationUrl.searchParams.get("query")?.trim() ||
    address.trim() ||
    coords.trim() ||
    formatBrandTitle(brand);
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapsQuery,
  )}&output=embed`;

  const cleanDash = (v: string) => v.replace(/\s*—\s*/g, " - ");
  const unifiedHours = monThu === fri && fri === weekend;
  const scheduleRows = unifiedHours
    ? [{ label: "Setiap Hari", value: cleanDash(hoursSummary.trim() || monThu) }]
    : [
        { label: "Senin - Kamis", value: cleanDash(monThu) },
        { label: "Jumat", value: cleanDash(fri) },
        { label: "Sabtu - Minggu", value: cleanDash(weekend) },
      ];

  return (
    <div className="loc-page">
      <div className="loc-container">
        <header className="loc-hero">
          <div className="loc-eyebrow">
            <span>Lokasi &amp; Info</span>
          </div>
          <h1 className="loc-title">Temukan {formatBrandTitle(brand)}</h1>
        </header>

        <section className="loc-main-grid" aria-label="Peta, jadwal, dan fasilitas kedai">
          <div className="loc-map-column">
            <div className="loc-map-frame">
              <iframe
                className="loc-map-iframe"
                src={googleMapsEmbedUrl}
                title={`Peta ${formatBrandTitle(brand)} di Google Maps`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="loc-address-bar">
              <div className="loc-address-copy">
                <span className="loc-section-kicker">Alamat</span>
                <p className="loc-address-text">{address}</p>
              </div>
              <a
                href={googleMapsHref}
                target="_blank"
                rel="noreferrer"
                className="loc-primary-btn"
              >
                <span>Buka Peta</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <aside className="loc-info-column">
            <div className="loc-ledger">
              <section className="loc-ledger-block" aria-labelledby="loc-hours-heading">
                <span id="loc-hours-heading" className="loc-section-kicker">
                  Jam Operasional
                </span>
                <div className="loc-hours-list">
                  {scheduleRows.map((row) => (
                    <div key={row.label} className="loc-hours-item">
                      <span className="loc-hours-day">{row.label}</span>
                      <span className="loc-hours-val">{row.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="loc-ledger-block" aria-labelledby="loc-fac-heading">
                <span id="loc-fac-heading" className="loc-section-kicker">
                  Fasilitas
                </span>
                <ul className="loc-fac-list">
                  {facilityNames.map((name) => (
                    <li key={name} className="loc-fac-row">
                      <span className="loc-fac-icon">{getFacilityIcon(name)}</span>
                      <span className="loc-fac-label">{name}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="loc-ledger-block loc-res-block" aria-labelledby="loc-res-heading">
                <span className="loc-section-kicker">Reservasi Rombongan</span>
                <h2 id="loc-res-heading" className="loc-res-title">
                  {phone}
                </h2>
                <a
                  className="loc-primary-btn full"
                  href={waHref(phone)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Hubungi WhatsApp</span>
                  <span aria-hidden="true">→</span>
                </a>
              </section>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
