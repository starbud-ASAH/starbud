"use client";

import Link from "next/link";
import { PromoEditor } from "@/components/admin/PromoEditor";
import {
  SettingsFormPage,
  type SettingsSection,
} from "@/components/admin/SettingsFormPage";
import {
  DEFAULT_SITE_SETTINGS,
  getMenuImageSrc,
  getMenuStartingPrice,
  getMenuVariantGroups,
} from "@/lib/data";
import { useGalleryItems, useMenuItems } from "@/lib/storage";
import { rp } from "@/lib/utils";

const HOME_SECTIONS: SettingsSection[] = [
  {
    title: "Gambar Utama",
    description: "Informasi utama dan foto pembuka.",
    className: "home-editor-hero",
    badge: "Beranda",
    fields: [
      {
        key: "h2",
        label: "Subjudul",
        defaultValue: DEFAULT_SITE_SETTINGS.h2,
        multiline: true,
      },
      {
        key: "h9",
        label: "Foto Utama",
        defaultValue: DEFAULT_SITE_SETTINGS.h9,
        type: "image",
      },
    ],
  },
  {
    title: "Cerita Starbud",
    description: "Teks filosofi di beranda.",
    className: "home-editor-story",
    badge: "Beranda",
    fields: [
      {
        key: "h10",
        label: "Foto Cerita Starbud",
        defaultValue: DEFAULT_SITE_SETTINGS.h10,
        type: "image",
      },
      {
        key: "h7",
        label: "Isi Cerita",
        defaultValue: DEFAULT_SITE_SETTINGS.h7,
        multiline: true,
      },
    ],
  },
];

function FeaturedMenuPreview() {
  const menu = useMenuItems();
  const featured = menu
    .filter((item) => item.on && item.fav)
    .slice(0, 4);

  return (
    <section className="home-editor-card">
      <header className="home-editor-heading">
        <div>
          <h3>Menu Andalan</h3>
          <p>Menu pilihan yang ditampilkan di halaman depan.</p>
        </div>
        <Link className="home-editor-link" href="/admin/menu">
          Kelola Menu <span aria-hidden="true">›</span>
        </Link>
      </header>
      {featured.length ? (
        <div className="home-menu-preview-grid">
          {featured.map((item) => (
            <article className="home-menu-preview-card" key={item.id}>
              <img src={getMenuImageSrc(item)} alt={item.n} loading="lazy" decoding="async" />
              <div>
                <b>{item.n}</b>
                <span>
                  {getMenuVariantGroups(item).length ? "Mulai " : ""}
                  {rp(getMenuStartingPrice(item))}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="home-editor-empty">
          Belum ada menu aktif yang ditandai sebagai menu andalan.
        </p>
      )}
    </section>
  );
}

function GalleryPreview() {
  const gallery = useGalleryItems();
  const photos = gallery
    .filter((item) => item.aktif)
    .sort((a, b) => a.urutan - b.urutan)
    .slice(0, 3);

  return (
    <section className="home-editor-card">
      <header className="home-editor-heading">
        <div>
          <h3>Galeri Starbud</h3>
          <p>Foto suasana yang sedang ditampilkan di halaman depan.</p>
        </div>
        <Link className="home-editor-link" href="/admin/gal">
          Kelola Galeri <span aria-hidden="true">›</span>
        </Link>
      </header>
      {photos.length ? (
        <div className="home-gallery-preview-grid">
          {photos.map((photo) => (
            <figure className="home-gallery-preview-card" key={photo.id}>
              <img src={photo.src} alt={photo.title || "Foto Galeri Starbud"} loading="lazy" decoding="async" />
              <figcaption>{photo.title || "Galeri Starbud"}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="home-editor-empty">
          Belum ada foto galeri yang aktif untuk ditampilkan.
        </p>
      )}
    </section>
  );
}

export default function AdminHomePage() {
  return (
    <SettingsFormPage
      title="Kelola Beranda"
      subtitle="Konten utama halaman depan."
      sections={HOME_SECTIONS}
    >
      <FeaturedMenuPreview />
      <PromoEditor />
      <GalleryPreview />
    </SettingsFormPage>
  );
}
