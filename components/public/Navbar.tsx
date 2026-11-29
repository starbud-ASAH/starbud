"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_SITE_SETTINGS, NAV_LINKS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

export function Navbar() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const brand = settings.g1 ?? DEFAULT_SITE_SETTINGS.g1;
  const statusBadge = settings.g3 ?? DEFAULT_SITE_SETTINGS.g3;

  return (
    <nav className="sb-nav">
      <div className="w">
        <Link className="lg" href="/">
          <BrandLogo size={36} alt={brand} />
          <span>{brand}</span>
        </Link>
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
        <span className="pill">
          <i className="dot" />
          {statusBadge}
        </span>
      </div>
    </nav>
  );
}
