"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS, NAV_LINKS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

function getInstagramUrl(value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
}

function getInstagramLabel(value: string): string {
  const handle = value
    .trim()
    .replace(/^https?:\/\/(?:www\.)?instagram\.com\//i, "")
    .replace(/\/+$/, "");
  return handle.startsWith("@") ? handle : `@${handle}`;
}

export function Footer() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const brand = settings.g1 || DEFAULT_SITE_SETTINGS.g1;
  const tagline = settings.g2 || DEFAULT_SITE_SETTINGS.g2;
  const description = settings.g5 || DEFAULT_SITE_SETTINGS.g5;
  const instagram = settings.g6 || DEFAULT_SITE_SETTINGS.g6;
  const instagramUrl = getInstagramUrl(instagram);
  const instagramLabel = getInstagramLabel(instagram);
  const address =
    settings.l1 && settings.l1 !== DEFAULT_SITE_SETTINGS.l1
      ? settings.l1
      : "Kawasan Cagar Budaya Citra Niaga Blok B-14, Jalan Niaga Utara, Pelabuhan, Kota Samarinda, Kalimantan Timur 75112.";
  const phone = settings.l7 || DEFAULT_SITE_SETTINGS.l7;
  const mapsUrl = settings.g7 || DEFAULT_SITE_SETTINGS.g7;
  const coords = settings.l3 || DEFAULT_SITE_SETTINGS.l3;

  let mapsQuery = address;
  try {
    const parsed = new URL(mapsUrl, "https://maps.google.com");
    mapsQuery =
      parsed.searchParams.get("q")?.trim() ||
      parsed.searchParams.get("query")?.trim() ||
      address ||
      coords;
  } catch {
    mapsQuery = address || coords;
  }
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapsQuery,
  )}&output=embed`;
  const mapLoading = pathname === "/lokasi" ? "eager" : "lazy";

  return (
    <footer className="ft">
      <div className="w ft-layout">
        <section className="ft-brand-column" aria-label="Tentang Starbud">
          <div className="ft-identity-head">
            <BrandLogo size={40} alt={brand} />
            <div>
              <b className="ft-brand-name">{brand}</b>
              <span className="ft-tagline">{tagline}</span>
            </div>
          </div>
          <p className="ft-desc">{description}</p>
        </section>

        <nav className="ft-nav-column" aria-label="Navigasi footer">
          <h5>Jelajahi</h5>
          <div className="ft-nav-links">
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        <section className="ft-contact-column" aria-labelledby="ft-contact-title">
          <h5 id="ft-contact-title">Hubungi</h5>
          <div className="ft-contact-list">
            <a
              className="ft-contact-item"
              href={waHref(phone)}
              target="_blank"
              rel="noreferrer"
            >
              <span className="ft-contact-label">WhatsApp</span>
              <span className="ft-contact-val">{phone}</span>
            </a>

            <a
              className="ft-contact-item"
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="ft-contact-label">Instagram</span>
              <span className="ft-contact-val">{instagramLabel}</span>
            </a>
          </div>
        </section>

        <section className="ft-location-column" aria-labelledby="ft-location-title">
          <h5 id="ft-location-title">Lokasi</h5>
          <div className="ft-map-box">
            <iframe
              className="ft-map-iframe"
              src={googleMapsEmbedUrl}
              title={`Peta lokasi ${brand}`}
              loading={mapLoading}
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="ft-address-text">{address}</p>
          <a
            className="ft-maps-link"
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
          >
            Lihat di Google Maps <span aria-hidden="true">→</span>
          </a>
        </section>
      </div>

      <div className="cp">
        <span>© 2024 Warkop Starbud Citra Niaga.</span>
        <Link href="/admin" className="ft-admin-link">
          Admin
        </Link>
      </div>
    </footer>
  );
}
