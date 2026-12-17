"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import PillNav from "@/components/public/PillNav/PillNav";
import { useTheme } from "@/components/theme/ThemeProvider";
import { DEFAULT_SITE_SETTINGS, NAV_LINKS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const statusBadge = settings.g3 ?? DEFAULT_SITE_SETTINGS.g3;
  const { theme, toggleTheme } = useTheme();

  const items = NAV_LINKS.map((item) => ({
    label: item.label,
    href: item.href,
  }));
  const activeHref = NAV_LINKS.find((item) =>
    isActivePath(pathname, item.href),
  )?.href;

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`sb-nav${isScrolled ? " is-scrolled" : ""}`}
      aria-label="Navigasi utama"
    >
      <div className="w nav-bar-inner">
        <Link href="/" className="nav-brand" aria-label={brand}>
          <BrandLogo size={24} alt="" />
          <span>{brand}</span>
        </Link>

        <div className="nav-pill-slot">
          <PillNav
            items={items}
            activeHref={activeHref}
            linkComponent={Link}
            theme="css"
            layout="joined"
            itemStyle="plain"
            hoverEffect="glide"
            indicator="none"
            surface="solid"
            size="md"
            stretch={0}
            bounce={0.2}
            collapse="auto"
            intro
            ariaLabel="Navigasi halaman"
            className="nav-pill"
          />
        </div>

        <div className="nav-actions">
          {statusBadge ? (
            <span className="nav-status">
              <span className="dot" />
              {statusBadge}
            </span>
          ) : null}

          <button
            suppressHydrationWarning
            type="button"
            className="theme-switch"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Ubah ke tema terang" : "Ubah ke tema gelap"
            }
            title={theme === "dark" ? "Tema Terang" : "Tema Gelap"}
          >
            <span className="theme-opt theme-opt-sun">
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
            <span className="theme-opt theme-opt-moon">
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
        </div>
      </div>
    </nav>
  );
}
