"use client";

import Link from "next/link";
import { PromoEditor } from "@/components/admin/PromoEditor";
import {
  SettingsFormPage,
  type SettingsSection,
} from "@/components/admin/SettingsFormPage";
import {
  DEFAULT_SITE_SETTINGS,
  IMAGES,
  getMenuImageSrc,
} from "@/lib/data";
import { useGalleryItems, useMenuItems } from "@/lib/storage";
import { rp } from "@/lib/utils";

const HOME_SECTIONS: SettingsSection[] = [
  {
    title: "Gambar Utama",
    description:
      "Atur judul, informasi utama, dan gambar yang tampil di bagian pembuka beranda.",
    badge: "Tampil di beranda",
    fields: [
      {
        key: "h1",
        label: "Judul Utama",
        defaultValue: DEFAULT_SITE_SETTINGS.h1,
      },
      {
        key: "h2",
        label: "Subjudul",
        defaultValue: DEFAULT_SITE_SETTINGS.h2,
        multiline: true,
      },
      {
        key: "h3",
        label: "Deskripsi",
        defaultValue: DEFAULT_SITE_SETTINGS.h3,
        multiline: true,
      },
      {
        key: "h4",
        label: "Jam Operasional",
        defaultValue: DEFAULT_SITE_SETTINGS.h4,
      },
      {
        key: "h5",
        label: "Ringkasan Lokasi",
        defaultValue: DEFAULT_SITE_SETTINGS.h5,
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
    description:
      "Kelola teks filosofi dan tombol yang tampil pada bagian cerita di beranda.",
    badge: "Tampil di beranda",
    previewImage: IMAGES.wajan,
    previewAlt: "Proses sangrai kopi di wajan kayu bakar Starbud",
    fields: [
      {
        key: "h6",
        label: "Judul Cerita",
        defaultValue: DEFAULT_SITE_SETTINGS.h6,
      },
      {
        key: "h7",
        label: "Isi Cerita",
        defaultValue: DEFAULT_SITE_SETTINGS.h7,
        multiline: true,
      },
      {
        key: "h8",
        label: "Teks Tombol Cerita",
        defaultValue: DEFAULT_SITE_SETTINGS.h8,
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
              <img src={getMenuImageSrc(item)} alt={item.n} />
              <div>
                <b>{item.n}</b>
                <span>{rp(item.p)}</span>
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
              <img src={photo.src} alt={photo.title || "Foto Galeri Starbud"} />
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
      subtitle="Atur konten utama yang tampil di halaman depan website."
      sections={HOME_SECTIONS}
      publicLink
    >
      <FeaturedMenuPreview />
      <PromoEditor />
      <GalleryPreview />
    </SettingsFormPage>
  );
}
