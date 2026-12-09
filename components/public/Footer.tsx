"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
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

  return (
    <footer className="ft">
      <div className="w ft-layout">
        <section className="ft-brand-column" aria-label="Tentang Starbud">
          <div className="ft-identity-head">
            <BrandLogo size={44} alt={brand} />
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
            <Link href="/">Beranda</Link>
            <Link href="/menu">Menu</Link>
            <Link href="/cerita">Cerita</Link>
            <Link href="/galeri">Galeri</Link>
            <Link href="/lokasi">Lokasi &amp; Info</Link>
            <Link href="/faq">FAQ</Link>
          </div>
        </nav>

        <section className="ft-contact-column" aria-labelledby="ft-contact-title">
          <h5 id="ft-contact-title">Hubungi Kami</h5>
          <a
            className="ft-contact-link"
            href={waHref(phone)}
            target="_blank"
            rel="noreferrer"
          >
            <span className="ft-contact-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 8.5c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4 0 .6.6 1 1.4 1.7 2.4 2.2.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.5-.4.7-.4.3-1 .5-1.6.4-1.4-.2-3-.9-4.5-2.2-1.2-1.1-2-2.4-2.3-3.5-.2-.7-.1-1.3.2-1.7Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="ft-contact-copy">
              <strong>WhatsApp</strong>
              <span>{phone}</span>
            </span>
          </a>

          <a
            className="ft-contact-link"
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="ft-contact-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <rect
                  x="3.5"
                  y="3.5"
                  width="17"
                  height="17"
                  rx="5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle cx="17.7" cy="6.8" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="ft-contact-copy">
              <strong>Instagram</strong>
              <span>{instagramLabel}</span>
            </span>
          </a>

          <div className="ft-contact-link ft-address">
            <span className="ft-contact-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 10.2c0 5-7 10.3-7 10.3S5 15.2 5 10.2a7 7 0 1 1 14 0Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <circle
                  cx="12"
                  cy="10"
                  r="2.2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="ft-contact-copy">
              <strong>Alamat</strong>
              <span>{address}</span>
              <a href={mapsUrl} target="_blank" rel="noreferrer">
                Lihat di Google Maps
                <span aria-hidden="true"> ↗</span>
              </a>
            </span>
          </div>
        </section>
      </div>

      <div className="cp">
        <span>© 2024 Warkop Starbud Citra Niaga. Hak cipta dilindungi.</span>
        <Link href="/admin" className="ft-admin-link">
          Login Admin
        </Link>
      </div>
    </footer>
  );
}
