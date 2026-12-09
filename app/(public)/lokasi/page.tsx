"use client";

import { useState } from "react";
import { DEFAULT_FACILITIES, DEFAULT_SITE_SETTINGS, IMAGES } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

export default function LokasiPage() {
  const settings = useSiteSettings();
  const [copied, setCopied] = useState(false);

  const address = settings.l1 ?? DEFAULT_SITE_SETTINGS.l1;
  const patokan = settings.l2 ?? DEFAULT_SITE_SETTINGS.l2;
  const coords = settings.l3 ?? DEFAULT_SITE_SETTINGS.l3;
  const monThu = settings.l4 ?? DEFAULT_SITE_SETTINGS.l4;
  const fri = settings.l5 ?? DEFAULT_SITE_SETTINGS.l5;
  const weekend = settings.l6 ?? DEFAULT_SITE_SETTINGS.l6;
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const facilitiesRaw = settings.l8 ?? DEFAULT_SITE_SETTINGS.l8;
  const mapsUrl = settings.g7 ?? DEFAULT_SITE_SETTINGS.g7;

  const facilityNames = facilitiesRaw
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean);

  const facilities = facilityNames.map((name, idx) => {
    const matched = DEFAULT_FACILITIES.find(
      (f) => f[0].toLowerCase() === name.toLowerCase(),
    );
    return [
      name,
      matched?.[1] ?? DEFAULT_FACILITIES[idx]?.[1] ?? "Tersedia untuk kenyamanan pengunjung.",
    ] as const;
  });

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w" style={{ padding: "56px 32px 32px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div className="sm" style={{ fontSize: 9 }}>
            — Panduan kedai &amp; denah selasar
          </div>
          <h1 style={{ marginTop: 20 }}>Temukan Starbud.</h1>
        </div>
        <p className="loc-intro-copy" style={{ maxWidth: 380 }}>
          Pintu selasar kami selalu terbuka untuk Anda yang mencari kehangatan kopi kayu
          bakar dan ketenangan malam Kota Samarinda.
        </p>
      </div>

      <div
        className="loc-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 20,
          margin: "40px 0",
        }}
      >
        <div>
          <div
            style={{
              borderRadius: 16,
              background: `url(${IMAGES.map}) center/cover`,
              height: 320,
              display: "flex",
              alignItems: "end",
              padding: 14,
            }}
          >
            <div
              className="card"
              style={{
                padding: "10px 16px",
                width: "100%",
                fontSize: 11,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <span>
                <b>Titik Lokasi Warkop Starbud</b> · KOORDINAT: {coords}
              </span>
              <a className="btn" href={mapsUrl} target="_blank" rel="noreferrer">
                BUKA PETUNJUK ARAH ↗
              </a>
            </div>
          </div>

          <div
            className="cc"
            style={{
              margin: "14px 0",
              fontSize: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div>
              <span className="sm" style={{ fontSize: 8 }}>
                Alamat lengkap
              </span>
              <br />
              <b>{address}</b>
              {patokan ? (
                <p style={{ margin: "6px 0 0", fontSize: 11, color: "#57534e" }}>
                  Patokan: {patokan}
                </p>
              ) : null}
            </div>
            <button type="button" className="btn d" onClick={handleCopy}>
              {copied ? "TERSALIN" : "SALIN ALAMAT"}
            </button>
          </div>

          <div className="cc">
            <h3 style={{ fontWeight: 500 }}>🕓 Jam Operasional</h3>
            <p style={{ marginTop: 12 }}>
              Senin — Kamis <b style={{ float: "right" }}>{monThu}</b>
            </p>
            <p>
              Jumat <b style={{ float: "right" }}>{fri}</b>
            </p>
            <p>
              Sabtu &amp; Minggu <b style={{ float: "right" }}>{weekend}</b>
            </p>
            <p style={{ fontSize: 11, color: "#57534e", marginTop: 10 }}>
              Pesanan terakhir (Last Order) ditutup 30 menit sebelum kedai tutup.
            </p>
          </div>
        </div>

        <div>
          <div className="card">
            <h3 style={{ fontWeight: 500 }}>Fasilitas Kenyamanan Pengunjung</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginTop: 16,
              }}
            >
              {facilities.map(([title, desc]) => (
                <div
                  key={title}
                  className="cc"
                  style={{ padding: 12, fontSize: 10 }}
                >
                  <b style={{ fontSize: 12 }}>{title}</b>
                  <br />
                  {desc}
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="sm" style={{ fontSize: 8 }}>
              Tanya &amp; reservasi
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 500, margin: "6px 0" }}>
              Ada Rencana Rombongan?
            </h3>
            <p className="loc-reservation-copy" style={{ fontSize: 12, marginBottom: 14 }}>
              Konfirmasi meja besar sebelum datang atau cek stok seduhan khas malam ini
              langsung.
            </p>
            <a
              className="btn"
              style={{ width: "100%", justifyContent: "space-between" }}
              href={waHref(phone)}
              target="_blank"
              rel="noreferrer"
            >
              WHATSAPP OWNER <span>→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
