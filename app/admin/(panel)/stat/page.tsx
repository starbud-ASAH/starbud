"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";

export default function AdminStatPage() {
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const muatTiket = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dashboard-ticket", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Gagal membuat tiket dashboard.");
        return;
      }
      setIframeUrl(data.url);
    } catch {
      setErrorMsg("Tidak dapat menghubungi server tiket dashboard.");
    }
  }, []);

  useEffect(() => {
    muatTiket();
  }, [muatTiket]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "starbud:dashboard-akses-ditolak") {
        muatTiket();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [muatTiket]);

  return (
    <AdminPage title="Analisis Produk & Dinamika Penjualan">
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "1050px",
          minHeight: "950px",
          marginTop: 12,
          overflow: "hidden",
          borderRadius: "12px",
        }}
      >
        {errorMsg ? (
          <p style={{ color: "#b91c1c" }}>{errorMsg}</p>
        ) : iframeUrl ? (
          <>
            <iframe
              src={iframeUrl}
              title="Dashboard Analitik Starbud"
              style={{
                width: "100%",
                height: "100%",
                border: "none",
              }}
              allow="clipboard-read; clipboard-write"
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: "36px",
                backgroundColor: "#f7f3eb",
                pointerEvents: "none",
              }}
            />
          </>
        ) : (
          <p>Menyiapkan tiket akses dashboard...</p>
        )}
      </div>
    </AdminPage>
  );
}
