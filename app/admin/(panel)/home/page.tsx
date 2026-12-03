"use client";

import { PromoEditor } from "@/components/admin/PromoEditor";
import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const HOME_FIELDS: SettingsField[] = [
  { key: "h1", label: "Judul Utama Hero", defaultValue: "WARUNG KOPI STARBUD" },
  {
    key: "h2",
    label: "Subjudul Hero (Opsional)",
    defaultValue: "Tempat Singgah,\nCerita Secangkir Kopi.",
    multiline: true,
  },
  { key: "h4", label: "Jam Operasional (Hero & Operasional)", defaultValue: "16.00 — 01.00 WITA" },
  {
    key: "h5",
    label: "Ringkasan Lokasi (Hero)",
    defaultValue: "Citra Niaga Blok B-14, Pelabuhan, Kec. Samarinda Kota, Kota Samarinda",
  },
  { key: "h6", label: "Judul Bagian Cerita / Filosofi", defaultValue: "CERITA STARBUD" },
  {
    key: "h7",
    label: "Isi Paragraf Filosofi",
    defaultValue: "Di Starbud, kami memanggang biji kopi menggunakan kayu bakar. Cara ini sudah menjadi bagian dari tradisi, dan dipercaya mampu menghadirkan aroma khas serta rasa yang lebih dalam pada setiap cangkir.",
    multiline: true,
  },
  {
    key: "h8",
    label: "Teks Tombol Cerita Kopi",
    defaultValue: "Kisah Starbud",
  },
  {
    key: "h9",
    label: "Foto Utama Hero",
    defaultValue: "/images/hero-splash.jpg",
    type: "image",
  },
];

export default function AdminHomePage() {
  return (
    <SettingsFormPage
      title="Kelola Tampilan Beranda"
      subtitle="Perbarui teks utama yang tampil di halaman depan website (judul utama langsung berubah di Beranda)."
      fields={HOME_FIELDS}
    >
      <PromoEditor />
    </SettingsFormPage>
  );
}
