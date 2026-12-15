"use client";

import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminShell";
import {
  useActivityLogs,
  useGalleryItems,
  useHeroSlides,
  useMenuItems,
  useStorySteps,
} from "@/lib/storage";

type ActivityIconName = "menu" | "gallery" | "story" | "location";
type StatIconName = "catalog" | "gallery" | "story" | "hero";

function getActivityIcon(entry: string): ActivityIconName {
  const message = entry.toLowerCase();
  if (message.includes("menu") || message.includes("harga")) return "menu";
  if (message.includes("foto") || message.includes("galeri")) return "gallery";
  if (message.includes("cerita")) return "story";
  return "location";
}

function ActivityLogIcon({ name }: { name: ActivityIconName }) {
  const props = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.75,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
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

function DashboardStatIcon({ name }: { name: StatIconName }) {
  const props = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.75,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {name === "catalog" && (
        <>
          <path d="M4 5.5h16v13H4z" />
          <path d="M8 5.5v13M11.5 9h5M11.5 12h5M11.5 15h3" />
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
      {name === "hero" && (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="m7 15 3-3 2 2 2-3 3 4" />
        </>
      )}
    </svg>
  );
}

export default function AdminDashPage() {
  const menu = useMenuItems();
  const gallery = useGalleryItems();
  const slides = useHeroSlides();
  const steps = useStorySteps();
  const logs = useActivityLogs();

  const stats: {
    icon: StatIconName;
    eyebrow: string;
    label: string;
    value: string;
    href: string;
  }[] = [
    {
      icon: "catalog",
      eyebrow: "Katalog",
      label: "Menu aktif",
      value: String(menu.filter((item) => item.on).length),
      href: "/admin/menu",
    },
    {
      icon: "gallery",
      eyebrow: "Media",
      label: "Foto galeri",
      value: String(gallery.filter((item) => item.aktif).length),
      href: "/admin/gal",
    },
    {
      icon: "story",
      eyebrow: "Cerita",
      label: "Tahapan cerita",
      value: String(steps.length),
      href: "/admin/story",
    },
    {
      icon: "hero",
      eyebrow: "Beranda",
      label: "Slide hero",
      value: String(slides.filter((slide) => slide.aktif).length),
      href: "/admin/story",
    },
  ];

  return (
    <AdminPage
      title="Selamat Datang, Pak Budi"
      description="Ringkasan konten yang sedang tampil di website."
    >
      <div className="ov-dashboard">
        <section className="ov-hero" aria-label="Aksi cepat">
          <div className="ov-hero-copy">
            <span className="ov-eyebrow">Ringkasan hari ini</span>
            <h3>Semua konten dalam satu tempat</h3>
            <p>Perbarui menu, cerita, dan galeri langsung dari sini.</p>
          </div>
          <div className="ov-hero-actions">
            <Link className="btn d" href="/admin/menu/new">
              Tambah menu
            </Link>
            <Link className="btn o" href="/admin/gal">
              Unggah foto
            </Link>
            <Link className="btn o" href="/admin/story">
              Kelola cerita
            </Link>
          </div>
        </section>

        <section className="ov-stats" aria-label="Ringkasan konten">
          {stats.map((stat) => (
            <Link className="ov-stat-card" href={stat.href} key={stat.label}>
              <span className="ov-stat-top">
                <span
                  className={`ov-stat-icon is-${stat.icon}`}
                  aria-hidden="true"
                >
                  <DashboardStatIcon name={stat.icon} />
                </span>
                <span className="ov-eyebrow">{stat.eyebrow}</span>
              </span>
              <b className="ov-stat-value">{stat.value}</b>
              <span className="ov-stat-label">{stat.label}</span>
              <span className="ov-stat-foot">
                <span>Kelola</span>
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </section>

        <div className="ov-split">
          <section className="ov-panel" aria-labelledby="ov-activity-title">
            <div className="ov-section-heading">
              <div>
                <h3 id="ov-activity-title">Aktivitas terbaru</h3>
                <p>Perubahan konten yang tercatat.</p>
              </div>
              <Link href="/admin/home" className="ov-section-link">
                Kelola konten
              </Link>
            </div>

            {logs.length ? (
              <ul className="ov-activity-list">
                {logs.slice(0, 4).map((entry, index) => (
                  <li className="ov-activity-item" key={`${entry}-${index}`}>
                    <span
                      className={`ov-activity-icon is-${getActivityIcon(entry)}`}
                      aria-hidden="true"
                    >
                      <ActivityLogIcon name={getActivityIcon(entry)} />
                    </span>
                    <p>{entry}</p>
                    <span className="ov-activity-tag">Konten</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ov-empty-activity">Belum ada aktivitas tercatat.</p>
            )}
          </section>

          <section className="ov-more" aria-labelledby="ov-more-title">
            <div className="ov-section-heading">
              <div>
                <h3 id="ov-more-title">Informasi lainnya</h3>
                <p>Halaman yang sering dibutuhkan.</p>
              </div>
            </div>
            <div className="ov-more-links">
              <Link href="/admin/stat" className="ov-more-link">
                <span>
                  <b>Lihat detail analisis</b>
                  <small>Lihat dashboard penjualan.</small>
                </span>
                <span className="ov-more-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link href="/admin/loc" className="ov-more-link">
                <span>
                  <b>Info website</b>
                  <small>Kelola identitas, lokasi, dan kontak.</small>
                </span>
                <span className="ov-more-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </AdminPage>
  );
}
