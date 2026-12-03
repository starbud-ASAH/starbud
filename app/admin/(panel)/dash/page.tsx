"use client";

import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminShell";
import {
  useActivityLogs,
  useFaqItems,
  useGalleryItems,
  useHeroSlides,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function AdminDashPage() {
  const menu = useMenuItems();
  const gallery = useGalleryItems();
  const faq = useFaqItems();
  const heroSlides = useHeroSlides();
  const logs = useActivityLogs();

  const activeCount = menu.filter((m) => m.on).length;
  const activeGallery = gallery.filter((item) => item.aktif).length;
  const activeSlides = heroSlides.filter((slide) => slide.aktif).length;
  const topFavorites = menu.filter((m) => m.fav).slice(0, 3);

  const kpis = [
    ["KATALOG MENU AKTIF", String(activeCount), "Sajian siap seduh di web publik."],
    ["FOTO GALERI AKTIF", String(activeGallery), "Dokumentasi suasana terbit di web."],
    ["FAQ PUBLIK", String(faq.length), "Pertanyaan terjawab untuk pengunjung."],
    ["SLIDE HERO CERITA", String(activeSlides), "Foto deck aktif di halaman cerita."],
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
