"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminShell";
import { useAdminSession } from "@/lib/storage";

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isLoggedIn = useAdminSession();

  useEffect(() => {
    try {
      if (!window.sessionStorage.getItem("adm")) {
        router.replace("/admin");
      }
    } catch {
      router.replace("/admin");
    }
  }, [isLoggedIn, router]);

  if (!isLoggedIn) {
    return (
      <div className="lgn">
        <div className="lgn-panel">Memeriksa sesi pengelola…</div>
      </div>
    );
  }

  return (
    <div className="ad">
      <AdminSidebar />
      <div>
        <div className="tb">
          <span>Ruang Kendali Starbud</span>
          <span>
            <i className="dot" aria-hidden="true" /> Kedai terbuka · Pakde Budiono
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
