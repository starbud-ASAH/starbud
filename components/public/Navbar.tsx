"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS, NAV_LINKS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

const THEME_EVENT = "starbud-theme";

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(THEME_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(THEME_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function getClientTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem("sb_theme");
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getInstagramUrl(handle: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return "https://instagram.com/warkopstarbud";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
}

export function Navbar() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const igHandle = settings.g6 ?? DEFAULT_SITE_SETTINGS.g6;
  const igUrl = getInstagramUrl(igHandle);

  const theme = useSyncExternalStore<"dark" | "light">(
    subscribeTheme,
    getClientTheme,
    () => "dark",
  );
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem("sb_theme", next);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      document.documentElement.setAttribute("data-theme", next);
    }
  };

  return (
    <nav className="sb-nav">
      <div className="w nav-bar-inner">
        <Link className="lg" href="/">
          <BrandLogo size={36} alt={brand} />
          <span>{brand}</span>
        </Link>

        <div className="nav-links" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                className={`l ${active ? "on" : ""}`}
                href={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-switch"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Ubah ke tema terang" : "Ubah ke tema gelap"
            }
            title={theme === "dark" ? "Tema Terang" : "Tema Gelap"}
          >
            <span className={`theme-opt ${theme === "light" ? "on" : ""}`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </span>
            <span className={`theme-opt ${theme === "dark" ? "on" : ""}`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </span>
          </button>
          <a
            href={igUrl}
            target="_blank"
            rel="noreferrer"
            className="nav-icon-btn"
            aria-label={`Instagram ${igHandle}`}
            title={`Instagram ${igHandle}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          </a>
          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setOpenPath(mobileOpen ? null : pathname)}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="nav-mobile-drawer">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                className={`nav-mobile-link ${active ? "on" : ""}`}
                href={item.href}
                onClick={() => setOpenPath(null)}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}
