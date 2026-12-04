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
    return window.localStorage.getItem("sb_theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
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
  const statusBadge = settings.g3 ?? DEFAULT_SITE_SETTINGS.g3;
  const instagram = settings.g6 ?? DEFAULT_SITE_SETTINGS.g6;
  const instagramUrl = getInstagramUrl(instagram);
  const storedTheme = useSyncExternalStore<"dark" | "light">(
    subscribeTheme,
    getClientTheme,
    () => "dark",
  );
  const [themeOverride, setThemeOverride] = useState<"dark" | "light" | null>(
    null,
  );
  const theme = themeOverride ?? storedTheme;
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem("sb_theme", next);
      setThemeOverride(null);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch (error) {
      setThemeOverride(next);
      console.error("Preferensi tema tidak dapat disimpan.", error);
    }
  };

  return (
    <nav className="sb-nav" aria-label="Navigasi utama">
      <div className="w nav-bar-inner">
        <Link className="lg" href="/">
          <BrandLogo size={28} alt={brand} />
          <span>{brand}</span>
        </Link>

        <div className="nav-links">
          {NAV_LINKS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                className={`l ${active ? "on" : ""}`}
                href={item.href}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="nav-actions">
          {statusBadge ? (
            <span className="nav-status">
              <span className="dot" />
              {statusBadge}
            </span>
          ) : null}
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
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m14.14-14.14-1.41 1.41" />
              </svg>
            </span>
            <span className={`theme-opt ${theme === "dark" ? "on" : ""}`}>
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
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </span>
          </button>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="nav-icon-btn"
            aria-label={`Instagram ${instagram}`}
            title={`Instagram ${instagram}`}
          >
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
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37a4 4 0 1 1-3.37-3.37 4 4 0 0 1 3.37 3.37Z" />
              <path d="M17.5 6.5h.01" />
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
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="nav-mobile-drawer">
          {NAV_LINKS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                className={`nav-mobile-link ${active ? "on" : ""}`}
                href={item.href}
                onClick={() => setOpenPath(null)}
                aria-current={active ? "page" : undefined}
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
