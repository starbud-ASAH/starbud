"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminShell";
import { AdminConfirmProvider } from "@/components/admin/confirm";
import { AdminToastProvider } from "@/components/admin/toast";
import { apiMe } from "@/lib/api/client";
import { setAdminSession } from "@/lib/storage";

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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const currentPage = pathname.startsWith("/admin/menu")
    ? "Kelola Menu"
    : ADMIN_PAGE_LABELS[pathname] || "Overview";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await apiMe();
        if (!cancelled) {
          setAdminSession(true);
          setAuthed(true);
        }
      } catch {
        if (!cancelled) {
          setAdminSession(false);
          setAuthed(false);
          router.replace("/admin");
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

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

  if (checking) {
    return (
      <div className="lgn">
        <div className="lgn-panel" role="status" aria-live="polite">
          Memeriksa sesi…
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="lgn">
        <div className="lgn-panel" role="status" aria-live="polite">
          Mengalihkan…
        </div>
      </div>
    );
  }

  return (
    <AdminConfirmProvider>
      <AdminToastProvider>
        <div className="ad">
        {sidebarOpen ? (
        <button
          type="button"
          className="sb-backdrop"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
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
              <i className="dot" aria-hidden="true" /> Online
            </span>
            <span className="tb-divider" aria-hidden="true" />
            <b>Admin</b>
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
      </AdminToastProvider>
    </AdminConfirmProvider>
  );
}
