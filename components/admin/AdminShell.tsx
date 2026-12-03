"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { setAdminSession } from "@/lib/storage";

const ADMIN_NAV = [
  { href: "/admin/dash", key: "dash", label: "Overview" },
  { href: "/admin/home", key: "home", label: "Kelola Beranda" },
  { href: "/admin/menu", key: "menu", label: "Kelola Menu" },
  { href: "/admin/story", key: "story", label: "Kelola Cerita" },
  { href: "/admin/gal", key: "gal", label: "Kelola Galeri" },
  { href: "/admin/faq", key: "faq", label: "Kelola FAQ" },
  { href: "/admin/loc", key: "loc", label: "Kelola Lokasi & Info" },
  { href: "/admin/ai", key: "ai", label: "Ide Konten AI" },
  { href: "/admin/stat", key: "stat", label: "Analisis Produk" },
  { href: "/admin/set", key: "set", label: "Pengaturan" },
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
            {item.label}
          </Link>
        );
      })}
      <div
        style={{
          marginTop: "auto",
          borderTop: "1px solid #e7e2dc",
          paddingTop: 12,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Link href="/">↗ Lihat Web Publik</Link>
        <button
          type="button"
          className="sb-out"
          style={{ color: "#e57f72" }}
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
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="pg">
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
