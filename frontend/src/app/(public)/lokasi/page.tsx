"use client";

import { PageHero } from "@/components/public/PageHero";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
import { PUBLIC_PAGE_META } from "@/lib/public-page-meta";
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

  const scheduleRows = [
    { label: "Senin - Minggu", value: "06.00 - 17.00 WITA" },
  ];

  return (
    <div className="loc-page">
      <PageHero
        title={PUBLIC_PAGE_META.lokasi.heroTitle}
        description={PUBLIC_PAGE_META.lokasi.description}
      />

      <div className="loc-container">

        <section className="loc-main-grid" aria-label="Peta, jadwal, dan fasilitas kedai">
          <div className="loc-map-column">
            <div className="loc-map-frame">
              <iframe
                className="loc-map-iframe"
                src={googleMapsEmbedUrl}
                title={`Peta ${formatBrandTitle(brand)} di Google Maps`}
                loading="eager"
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
                className="loc-primary-btn reflect-button"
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
                <span id="loc-res-heading" className="loc-section-kicker">
                  Reservasi Rombongan
                </span>
                <a
                  className="loc-primary-btn full reflect-button"
                  href={waHref(phone)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="loc-wa-label">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.049-.52-.05-.148-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
                      />
                    </svg>
                    <span>Hubungi WhatsApp</span>
                  </span>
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
