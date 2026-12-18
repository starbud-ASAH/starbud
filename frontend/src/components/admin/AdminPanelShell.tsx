"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminShell";
import { AdminConfirmProvider } from "@/components/admin/confirm";
import { AdminToastProvider } from "@/components/admin/toast";
import { apiLogout, apiMe } from "@/lib/api/client";
import { setAdminSession, syncAdminData } from "@/lib/storage";

const ADMIN_PAGE_LABELS: Record<string, string> = {
  "/admin/dash": "Overview",
  "/admin/home": "Kelola Beranda",
  "/admin/berita": "Kelola Berita",
  "/admin/story": "Kelola Cerita",
  "/admin/gal": "Kelola Galeri",
  "/admin/loc": "Info Website",
  "/admin/ai": "Ide Konten AI",
  "/admin/stat": "Analisis Produk",
};

export function AdminPanelShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const currentPage = pathname.startsWith("/admin/menu")
    ? "Kelola Menu"
    : pathname.startsWith("/admin/berita")
      ? "Kelola Berita"
    : ADMIN_PAGE_LABELS[pathname] || "Overview";

  useEffect(() => {
    document.title = `${currentPage} · Admin Starbud`;
  }, [currentPage]);

  useEffect(() => {
    let active = true;
    let expiryTimer: number | undefined;
    apiMe()
      .then(({ sessionExpiresAt }) => {
        if (!active) return;
        const remainingMs = sessionExpiresAt - Date.now();
        if (remainingMs <= 0) {
          setAdminSession(false);
          router.replace("/admin");
          return;
        }
        setAdminSession(true);
        setAuthChecked(true);
        void syncAdminData();
        expiryTimer = window.setTimeout(() => {
          setAdminSession(false);
          void apiLogout().catch((error) => {
            console.error("[auth] gagal menutup sesi yang kedaluwarsa:", error);
          });
          router.replace("/admin");
        }, remainingMs);
      })
      .catch(() => {
        if (!active) return;
        setAdminSession(false);
        router.replace("/admin");
      });
    return () => {
      active = false;
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
    };
  }, [router]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let storedCollapsed = false;
    try {
      storedCollapsed =
        window.localStorage.getItem("adm_sb_collapsed") === "1";
    } catch {
      /* penyimpanan tidak tersedia */
    }
    if (!storedCollapsed) return;
    const frame = window.requestAnimationFrame(() => {
      setSidebarCollapsed(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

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

  const persistCollapsed = (next: boolean) => {
    setSidebarCollapsed(next);
    try {
      window.localStorage.setItem("adm_sb_collapsed", next ? "1" : "0");
    } catch {
      /* penyimpanan tidak tersedia */
    }
  };

  const closeSidebar = () => {
    if (isMobile) setSidebarOpen(false);
    else persistCollapsed(true);
  };

  const navigateSidebar = () => {
    if (isMobile) setSidebarOpen(false);
  };

  const toggleSidebar = () => {
    if (isMobile) setSidebarOpen(true);
    else persistCollapsed(!sidebarCollapsed);
  };

  if (!authChecked) {
    return null;
  }

  return (
    <div className={`ad${sidebarCollapsed ? " is-collapsed" : ""}`}>
      <AdminConfirmProvider>
        <AdminToastProvider>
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
            collapsed={sidebarCollapsed}
            onClose={closeSidebar}
            onNavigate={navigateSidebar}
            onToggleCollapse={() => persistCollapsed(!sidebarCollapsed)}
          />
          <div>
            <div className="tb">
              <button
                type="button"
                className="tb-menu-toggle"
                aria-label={
                  isMobile
                    ? "Buka menu navigasi"
                    : sidebarCollapsed
                      ? "Buka menu navigasi"
                      : "Tutup menu navigasi"
                }
                aria-controls="admin-sidebar"
                aria-expanded={isMobile ? sidebarOpen : !sidebarCollapsed}
                onClick={toggleSidebar}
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
        </AdminToastProvider>
      </AdminConfirmProvider>
    </div>
  );
}
