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
        <p style={{ color: "#57534e", fontSize: 12 }}>
          Memeriksa sesi pengelola…
        </p>
      </div>
    );
  }

  return (
    <div className="ad">
      <AdminSidebar />
      <div>
        <div className="tb">
          <span>Beranda Pengelola</span>
          <span>
            <i className="dot" style={{ display: "inline-block" }} /> Kedai Terbuka
            untuk Umum &nbsp; <b>Pakde Budiono</b>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
