"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/ui";
import { ApiRequestError, fetchDashboardTicket } from "@/lib/api/client";

const MAKS_RETRY_TOLAK = 2;

export default function AdminStatPage() {
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const retryRef = useRef(0);

  const muatTiket = useCallback(async (resetRetry = false) => {
    if (resetRetry) {
      retryRef.current = 0;
    }
    try {
      const data = await fetchDashboardTicket();
      setIframeUrl(data.url);
      setErrorMsg(null);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiRequestError
          ? error.message
          : "Tidak dapat menghubungi server tiket dashboard.",
      );
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void muatTiket(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [muatTiket]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type !== "starbud:dashboard-akses-ditolak") {
        return;
      }

      if (iframeUrl) {
        try {
          const expectedOrigin = new URL(iframeUrl).origin;
          if (event.origin !== expectedOrigin) {
            return;
          }
        } catch {
        }
      }

      if (retryRef.current >= MAKS_RETRY_TOLAK) {
        const alasan =
          typeof event.data?.alasan === "string" ? ` (${event.data.alasan})` : "";
        setErrorMsg(
          `Tiket dashboard ditolak berulang kali${alasan}. Periksa kesamaan DASHBOARD_TICKET_SECRET di Vercel dan Streamlit.`,
        );
        return;
      }

      retryRef.current += 1;
      void muatTiket(false);
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [iframeUrl, muatTiket]);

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
          <div>
            <AdminNotice tone="error">{errorMsg}</AdminNotice>
            <button
              type="button"
              className="btn o"
              style={{ marginTop: 12 }}
              onClick={() => {
                setErrorMsg(null);
                void muatTiket(true);
              }}
            >
              Coba lagi
            </button>
          </div>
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
                backgroundColor: "#f7f8fa",
                pointerEvents: "none",
              }}
            />
          </>
        ) : (
          <p>Sedang memuat dashboard analisis produk…</p>
        )}
      </div>
    </AdminPage>
  );
}
