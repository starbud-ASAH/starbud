"use client";

import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminShell";
import {
  useActivityLogs,
  useGalleryItems,
  useMenuItems,
  useStorySteps,
} from "@/lib/storage";

type ActivityIconName = "menu" | "gallery" | "story" | "location";

function getActivityIcon(entry: string): ActivityIconName {
  const message = entry.toLowerCase();
  if (message.includes("menu") || message.includes("harga")) return "menu";
  if (message.includes("foto") || message.includes("galeri")) return "gallery";
  if (message.includes("cerita")) return "story";
  return "location";
}

function ActivityLogIcon({ name }: { name: ActivityIconName }) {
  const iconProps = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.75,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...iconProps}>
      {name === "menu" && (
        <>
          <path d="M5 4.5h14v15H5z" />
          <path d="M9 4.5v15M12 9h4M12 12h4M12 15h3" />
        </>
      )}
      {name === "gallery" && (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m5 17 4-4 3 3 3-4 4 5" />
        </>
      )}
      {name === "story" && (
        <>
          <path d="M6 4.5h12v15H6z" />
          <path d="M9 9h6M9 12h6M9 15h4" />
        </>
      )}
      {name === "location" && (
        <>
          <path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2" />
        </>
      )}
    </svg>
  );
}

export default function AdminDashPage() {
  const menu = useMenuItems();
  const gallery = useGalleryItems();
  const storySteps = useStorySteps();
  const logs = useActivityLogs();

  const activeMenuCount = menu.filter((item) => item.on).length;
  const activeGalleryCount = gallery.filter((item) => item.aktif).length;

  const stats = [
    {
      icon: "catalog",
      eyebrow: "KATALOG",
      label: "Menu Aktif",
      value: String(activeMenuCount),
      description: "Menu yang ditampilkan di website.",
      href: "/admin/menu",
    },
    {
      icon: "▧",
      eyebrow: "MEDIA",
      label: "Foto Galeri",
      value: String(activeGalleryCount),
      description: "Foto galeri yang dipublikasikan.",
      href: "/admin/gal",
    },
    {
      icon: "◷",
      eyebrow: "CERITA",
      label: "Tahapan Cerita",
      value: String(storySteps.length),
      description: "Tahapan cerita yang tersedia di website.",
      href: "/admin/story",
    },
    {
      icon: "↗",
      eyebrow: "AKSES",
      label: "Akses Pengunjung",
      value: "—",
      description: "Data kunjungan belum tersedia.",
    },
  ];

  return (
    <AdminPage title="Selamat Datang, Pak Budi">
      <div className="ov-dashboard">
        <section className="ov-status" aria-label="Status website">
          <div className="ov-status-summary">
            <span className="ov-status-indicator" aria-hidden="true" />
            <div>
              <b>Website Warkop Starbud</b>
              <p>
                Ringkasan menu, galeri, dan cerita yang dikelola di website.
              </p>
            </div>
          </div>
          <div className="ov-status-detail">
            <span className="ov-eyebrow">RINGKASAN</span>
            <b>Konten publik</b>
          </div>
          <div className="ov-status-detail">
            <span className="ov-eyebrow">STATUS INFORMASI</span>
            <span className="ov-status-badge">● Dikelola</span>
          </div>
        </section>

        <section className="ov-stats" aria-label="Ringkasan konten">
          {stats.map((stat) => {
            const content = (
              <>
                <span className="ov-stat-top">
                  <span className="ov-stat-icon" aria-hidden="true">
                    {stat.icon === "catalog" ? (
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M4 5.5h16v13H4z" />
                        <path d="M8 5.5v13M11.5 9h5M11.5 12h5M11.5 15h3" />
                      </svg>
                    ) : (
                      stat.icon
                    )}
                  </span>
                  <span className="ov-eyebrow">{stat.eyebrow}</span>
                </span>
                <b className="ov-stat-value">{stat.value}</b>
                <span className="ov-stat-label">{stat.label}</span>
                <span className="ov-stat-description">{stat.description}</span>
              </>
            );

            return stat.href ? (
              <Link className="ov-stat-card" href={stat.href} key={stat.label}>
                {content}
              </Link>
            ) : (
              <div className="ov-stat-card ov-stat-card-static" key={stat.label}>
                {content}
              </div>
            );
          })}
        </section>

        <section className="ov-panel" aria-labelledby="ov-activity-title">
          <div className="ov-section-heading">
            <div>
              <h3 id="ov-activity-title">Aktivitas Terbaru</h3>
              <p className="ov-eyebrow">PEMBARUAN AKTIVITAS PUBLIKASI KONTEN</p>
            </div>
            <Link href="/admin/home" className="ov-section-link">
              Kelola Konten <span aria-hidden="true">›</span>
            </Link>
          </div>

          {logs.length ? (
            <ul className="ov-activity-list">
              {logs.slice(0, 4).map((entry, index) => (
                <li className="ov-activity-item" key={`${entry}-${index}`}>
                  <span className="ov-activity-icon" aria-hidden="true">
                    <ActivityLogIcon name={getActivityIcon(entry)} />
                  </span>
                  <p>{entry}</p>
                  <span className="ov-activity-tag">Konten</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ov-empty-activity">
              Belum ada aktivitas yang tercatat.
            </p>
          )}
        </section>

        <section className="ov-more" aria-labelledby="ov-more-title">
          <div className="ov-section-heading">
            <div>
              <h3 id="ov-more-title">Informasi Lainnya</h3>
              <p>Layanan analisis dan pengaturan website.</p>
            </div>
          </div>
          <div className="ov-more-links">
            <Link href="/admin/stat" className="ov-more-link">
              <span className="ov-more-icon" aria-hidden="true">
                ↗
              </span>
              <span>
                <b>Analisis Produk</b>
                <small>Lihat ringkasan penjualan dan performa menu.</small>
              </span>
              <span className="ov-more-arrow" aria-hidden="true">
                ›
              </span>
            </Link>
            <Link href="/admin/set" className="ov-more-link">
              <span className="ov-more-icon" aria-hidden="true">
                ⚙
              </span>
              <span>
                <b>Pengaturan Website</b>
                <small>Kelola informasi dan preferensi website.</small>
              </span>
              <span className="ov-more-arrow" aria-hidden="true">
                ›
              </span>
            </Link>
          </div>
        </section>
      </div>
    </AdminPage>
  );
}
