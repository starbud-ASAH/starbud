"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

export function Footer() {
  const settings = useSiteSettings();
  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const tagline = settings.g2 ?? DEFAULT_SITE_SETTINGS.g2;
  const quote = settings.g4 ?? DEFAULT_SITE_SETTINGS.g4;
  const description = settings.g5 ?? DEFAULT_SITE_SETTINGS.g5;

  return (
    <footer className="ft">
      <div className="w ft-simple">
        <div className="ft-identity">
          <div className="ft-identity-head">
            <BrandLogo size={40} alt={brand} />
            <div>
              <b className="ft-brand-name">{brand}</b>
              <span className="ft-tagline">{tagline}</span>
            </div>
          </div>
          <p className="ft-desc">{description}</p>
          {quote ? <p className="ft-quote">“{quote}”</p> : null}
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
