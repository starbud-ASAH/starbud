"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminShell";
import { useAdminSession } from "@/lib/storage";

const ADMIN_PAGE_LABELS: Record<string, string> = {
  "/admin/dash": "Overview",
  "/admin/home": "Kelola Beranda",
  "/admin/story": "Kelola Cerita",
  "/admin/gal": "Kelola Galeri",
  "/admin/loc": "Kelola Lokasi & Info",
  "/admin/ai": "Ide Konten AI",
  "/admin/stat": "Analisis Website",
  "/admin/set": "Pengaturan",
};

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoggedIn = useAdminSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentPage = pathname.startsWith("/admin/menu")
    ? "Kelola Menu"
    : ADMIN_PAGE_LABELS[pathname] || "Overview";

  useEffect(() => {
    try {
      if (!window.sessionStorage.getItem("adm")) {
        router.replace("/admin");
      }
    } catch {
      router.replace("/admin");
    }
  }, [isLoggedIn, router]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  if (!isLoggedIn) {
    return (
      <div className="lgn">
        <div className="lgn-panel">Memeriksa sesi pengelola…</div>
      </div>
    );
  }

  return (
    <div className="ad">
      {sidebarOpen ? (
        <button
          type="button"
          className="sb-backdrop"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div>
        <div className="tb">
          <button
            type="button"
            className="tb-menu-toggle"
            aria-label="Buka menu navigasi"
            aria-controls="admin-sidebar"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="tb-crumb">
            <Link href="/admin/dash">Beranda Pengelola</Link>
            <span aria-hidden="true">/</span>
            <b>{currentPage}</b>
          </div>
          <div className="tb-account">
            <span className="tb-online">
              <i className="dot" aria-hidden="true" /> Aktif (Online)
            </span>
            <span className="tb-divider" aria-hidden="true" />
            <b>Pak Budi</b>
            <span className="tb-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="8" r="3.2" />
                <path d="M5.5 20c.6-3.4 3.1-5.2 6.5-5.2s5.9 1.8 6.5 5.2" />
              </svg>
            </span>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
