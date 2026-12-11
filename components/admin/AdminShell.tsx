"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { apiLogout } from "@/lib/api/client";
import { setAdminSession } from "@/lib/storage";

const ADMIN_NAV = [
  {
    href: "/admin/dash",
    key: "dash",
    label: "Overview",
    icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  },
  {
    href: "/admin/home",
    key: "home",
    label: "Kelola Beranda",
    icon: "m3 10 9-7 9 7M5 9v12h14V9m-9 12v-7h4v7",
  },
  {
    href: "/admin/menu",
    key: "menu",
    label: "Kelola Menu",
    icon: "M5 4v5a3 3 0 0 0 6 0V4m-3 0v16m6-11v11m0-16v5a4 4 0 0 0 4 4V4",
  },
  {
    href: "/admin/berita",
    key: "news",
    label: "Kelola Berita",
    icon: "M5 4h12a2 2 0 0 1 2 2v14H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 4h7M8 11h7M8 14h5",
  },
  {
    href: "/admin/story",
    key: "story",
    label: "Kelola Cerita",
    icon: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  },
  {
    href: "/admin/gal",
    key: "gal",
    label: "Kelola Galeri",
    icon: "M3 5h18v14H3zM7 9h.01M21 16l-5-5L5 19",
  },
  {
    href: "/admin/loc",
    key: "loc",
    label: "Kelola Lokasi & Info",
    icon: "M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0ZM12 10h.01",
  },
  {
    href: "/admin/ai",
    key: "ai",
    label: "Ide Konten AI",
    icon: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 11 .9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14Z",
  },
  {
    href: "/admin/stat",
    key: "stat",
    label: "Analisis Website",
    icon: "M3 3v18h18M7 14l4-4 3 3 6-7",
  },
  {
    href: "/admin/set",
    key: "set",
    label: "Pengaturan",
    icon: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.09a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.73l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.73v-.51a2 2 0 0 1 1-1.72l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  },
] as const;

export function AdminSidebar({
  isOpen,
  collapsed,
  onClose,
  onNavigate,
  onToggleCollapse,
}: {
  isOpen: boolean;
  collapsed: boolean;
  onClose: () => void;
  onNavigate?: () => void;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      /* sesi lokal tetap dibersihkan meski permintaan gagal */
    }
    setAdminSession(false);
    router.push("/admin");
    router.refresh();
  };

  return (
    <aside
      id="admin-sidebar"
      className={`sb${isOpen ? " is-open" : ""}`}
      aria-label="Navigasi dashboard admin"
    >
      <button
        type="button"
        className="sb-close"
        aria-label="Tutup menu navigasi"
        onClick={onClose}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <div className="sb-head">
        <Link href="/admin/dash" className="sb-brand" title="Starbud Admin">
          <BrandLogo size={28} alt="Starbud" />
          <span className="sb-brand-copy">
            <b>STARBUD ADMIN</b>
            <small>WARKOP TRADISIONAL</small>
          </span>
        </Link>
        <button
          type="button"
          className="sb-toggle"
          aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Buka sidebar" : "Tutup sidebar"}
          onClick={onToggleCollapse}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 6 9 12l5.5 6" />
          </svg>
        </button>
      </div>
      <small className="sb-section-label">Pengelolaan</small>
      {ADMIN_NAV.map((item) => {
        const active =
          item.key === "menu"
            ? pathname.startsWith("/admin/menu")
            : item.key === "news"
              ? pathname.startsWith("/admin/berita")
            : pathname === item.href;
        return (
          <Link
            key={item.key}
            className={`sb-link${active ? " on" : ""}`}
            href={item.href}
            title={item.label}
            onClick={onNavigate ?? onClose}
          >
            <span className="sb-link-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={item.icon} />
              </svg>
            </span>
            <span className="sb-link-text">{item.label}</span>
          </Link>
        );
      })}
      <div>
        <Link
          className="sb-public-link"
          href="/"
          target="_blank"
          rel="noreferrer"
          title="Tinjau Website"
        >
          <span className="sb-link-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
            </svg>
          </span>
          <span className="sb-link-text">Tinjau Website</span>
        </Link>
        <button
          type="button"
          className="sb-out"
          title="Keluar"
          onClick={handleLogout}
        >
          <span className="sb-link-text">Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export function AdminPage({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`pg${className ? ` ${className}` : ""}`}>
      <header className="pg-head">
        <div>
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {action ? <div className="pg-action">{action}</div> : null}
      </header>
      {children}
    </div>
  );
}
