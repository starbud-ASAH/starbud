"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/ui";

export default function AdminStatPage() {
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const muatTiket = useCallback(async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      const response = await fetch("/api/dashboard-ticket", {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || "Tiket dashboard tidak tersedia.");
      }
      setIframeUrl(data.url);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? `Gagal memuat dashboard: ${error.message}`
          : "Gagal memuat dashboard. Coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void muatTiket());
  }, [muatTiket]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "starbud:dashboard-akses-ditolak") {
        void muatTiket();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [muatTiket]);

  return (
    <AdminPage
      title="Analisis Produk"
      description="Dashboard penjualan dan performa menu."
      action={
        <button type="button" className="btn o" onClick={() => void muatTiket()}>
          Muat ulang
        </button>
      }
    >
      {errorMsg ? (
        <AdminNotice tone="error">
          {errorMsg} Periksa koneksi lalu coba lagi.
        </AdminNotice>
      ) : null}

      <div className="ad-stat-frame">
        {iframeUrl ? (
          <iframe
            src={iframeUrl}
            title="Dashboard analitik Starbud"
            allow="clipboard-read; clipboard-write"
          />
        ) : (
          <div className="ad-stat-panel">
            <p>{loading ? "Menyiapkan dashboard…" : "Dashboard belum tersedia."}</p>
            {!loading ? (
              <button
                type="button"
                className="btn d"
                onClick={() => void muatTiket()}
              >
                Coba lagi
              </button>
            ) : null}
          </div>
        )}
      </div>
    </AdminPage>
  );
}
