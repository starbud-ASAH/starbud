"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS, NAV_LINKS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

export function Footer() {
  const settings = useSiteSettings();
  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const tagline = settings.g2 ?? DEFAULT_SITE_SETTINGS.g2;
  const quote = settings.g4 ?? DEFAULT_SITE_SETTINGS.g4;
  const description = settings.g5 ?? DEFAULT_SITE_SETTINGS.g5;
  const instagram = settings.g6 ?? DEFAULT_SITE_SETTINGS.g6;
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const hours = settings.h4 ?? DEFAULT_SITE_SETTINGS.h4;
  const address = settings.h5 ?? DEFAULT_SITE_SETTINGS.h5;

  return (
    <footer className="ft">
      <div className="w">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 10,
            }}
          >
            <BrandLogo size={42} alt={brand} />
            <div>
              <b
                className="ft-brand-name"
                style={{ fontSize: 16, display: "block" }}
              >
                {brand}
              </b>
              <div className="sm" style={{ fontSize: 8, marginTop: 2 }}>
                {tagline}
              </div>
            </div>
          </div>
          {description}
        </div>
        <div>
          <h5>JAM OPERASIONAL</h5>
          Setiap Hari{" "}
          <b className="ft-hours" style={{ float: "right" }}>
            {hours}
          </b>
          <p style={{ marginTop: 14, fontStyle: "italic" }}>“{quote}”</p>
        </div>
        <div>
          <h5>KEDAI &amp; KONTAK</h5>
          {address}
          <br />
          <br />
          {phone}
          <br />
          {instagram}
        </div>
        <div>
          <h5>NAVIGASI CEPAT</h5>
          {NAV_LINKS.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="cp">
        <span>
          <Link href="/admin" className="ft-admin-link">
            Login Admin
          </Link>
          © 2024 Warkop Starbud Citra Niaga. Hak cipta dilindungi.
        </span>
        <span className="sm">Arsip Rasa Nusantara · Samarinda</span>
      </div>
    </footer>
  );
}
