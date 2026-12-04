"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { setAdminSession } from "@/lib/storage";

const ADMIN_NAV = [
  {
    href: "/admin/dash",
    key: "dash",
    label: "Overview",
    icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  },
  {
    href: "/admin/home",
    key: "home",
    label: "Kelola Beranda",
    icon: "m3 9 9-6 9 6M5 8v12h14V8m-9 12v-7h4v7",
  },
  {
    href: "/admin/menu",
    key: "menu",
    label: "Kelola Menu",
    icon: "M4 3v6a3 3 0 0 0 6 0V3m-3 0v18m7-11v11m0-21v6a4 4 0 0 0 4 4V3",
  },
  {
    href: "/admin/story",
    key: "story",
    label: "Kelola Cerita",
    icon: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21zM4 4.5V21m4-14h8m-8 4h8",
  },
  {
    href: "/admin/gal",
    key: "gal",
    label: "Kelola Galeri",
    icon: "M3 4h18v16H3zM7 8h.01M21 15l-5-5L5 20",
  },
  {
    href: "/admin/loc",
    key: "loc",
    label: "Kelola Lokasi & Info",
    icon: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM12 10h.01",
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
    label: "Analisis Produk",
    icon: "M3 3v18h18M7 14l4-4 3 3 6-7",
  },
  {
    href: "/admin/set",
    key: "set",
    label: "Pengaturan",
    icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v3m0 14v3m10-10h-3M5 12H2m17.1-7.1-2.1 2.1M7 17l-2.1 2.1m14.2 0L17 17M7 7 4.9 4.9",
  },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    setAdminSession(false);
    router.push("/admin");
  };

  return (
    <aside className="sb">
      <b
        className="sm"
        style={{
          padding: "8px 14px 16px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <BrandLogo size={28} alt="Starbud Admin" />
        <span>Starbud Admin</span>
      </b>
      <small>NAVIGASI UTAMA</small>
      {ADMIN_NAV.map((item) => {
        const active =
          item.key === "menu"
            ? pathname.startsWith("/admin/menu")
            : pathname === item.href;
        return (
          <Link
            key={item.key}
            className={active ? "on" : ""}
            href={item.href}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={item.icon} />
            </svg>
            {item.label}
          </Link>
        );
      })}
      <div
        style={{
          marginTop: "auto",
          borderTop: "1px solid #918b86",
          paddingTop: 12,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Link className="sb-public-link" href="/">
          ↗ Lihat Web Publik
        </Link>
        <button
          type="button"
          className="sb-out"
          style={{ color: "#292524" }}
          onClick={handleLogout}
        >
          ⎋ Keluar
        </button>
      </div>
    </aside>
  );
}

export function AdminPage({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`pg${className ? ` ${className}` : ""}`}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2>{title}</h2>
        </div>
        {action ? <div>{action}</div> : null}
      </div>
      {children}
    </div>
  );
}
