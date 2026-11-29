"use client";

import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminShell";
import { useActivityLogs, useMenuItems } from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function AdminDashPage() {
  const menu = useMenuItems();
  const logs = useActivityLogs();

  const activeCount = menu.filter((m) => m.on).length;
  const topFavorites = menu.filter((m) => m.fav).slice(0, 3);

  const kpis = [
    ["MINAT PETA & NAVIGASI", "342", "Klik rute Google Maps bulan ini."],
    [
      "TANYA KOPI AI",
      "512",
      "Pertanyaan terjawab seputar fasilitas & varian seduhan.",
    ],
    ["KATALOG MENU AKTIF", String(activeCount), "Sajian siap seduh di web publik."],
    ["ARSIP FOTO & NARASI", "18", "Foto terkurasi terbit aktif."],
  ] as const;

  return (
    <AdminPage title="Selamat Malam, Pakde Budiono.">
      <p style={{ color: "#57534e" }}>
        Ringkasan operasional dan kendali cepat seluruh fitur website Warkop Starbud
        malam ini.
      </p>

      <div className="k4">
        {kpis.map(([label, value, desc]) => (
          <div key={label} className="kc">
            <span className="sm" style={{ fontSize: 9 }}>
              {label}
            </span>
            <b>{value}</b>
            <p style={{ fontSize: 11, color: "#57534e" }}>{desc}</p>
          </div>
        ))}
      </div>

      <div className="fg">
        <div
          className="pn"
          style={{ background: "#1f1b18", color: "#fff", minHeight: 240 }}
        >
          <span className="sm" style={{ fontSize: 9 }}>
            Modul beranda &amp; hero
          </span>
          <h3
            style={{
              fontSize: 28,
              fontWeight: 500,
              margin: "50px 0 10px",
            }}
          >
            &ldquo;Kopi Kayu Bakar. Diracik Segar Setiap Cangkir.&rdquo;
          </h3>
          <p style={{ color: "#a8a29e", fontSize: 12 }}>
            Ditopang video latar seduhan tungku arang tradisional.
          </p>
        </div>

        <div className="pn">
          <span className="sm" style={{ fontSize: 9 }}>
            Menu andalan &amp; harga
          </span>
          {topFavorites.map((m) => (
            <p
              key={m.id}
              style={{
                margin: "14px 0",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <b>{m.n}</b>
              <b>{rp(m.p)}</b>
            </p>
          ))}
          <Link href="/admin/menu" style={{ fontWeight: 700, fontSize: 12 }}>
            Buka Kelola Menu ›
          </Link>
        </div>
      </div>

      <div className="pn" style={{ marginTop: 20 }}>
        <span className="sm" style={{ fontSize: 9 }}>
          Aktivitas &amp; log interaksi terakhir
        </span>
        {logs.map((entry, idx) => (
          <p
            key={`${idx}-${entry}`}
            style={{
              background: "#f6f4f1",
              borderRadius: 8,
              padding: 10,
              marginTop: 8,
              fontSize: 12,
            }}
          >
            {entry}
          </p>
        ))}
      </div>
    </AdminPage>
  );
}
