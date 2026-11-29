"use client";

import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const HOME_FIELDS: SettingsField[] = [
  { key: "h1", label: "Label Kecil Atas", defaultValue: "TRADISI KOPI KAYU BAKAR" },
  {
    key: "h2",
    label: "Judul Utama (Headline)",
    defaultValue: "Satu kedai, satu tungku kayu bakar.",
  },
  {
    key: "h3",
    label: "Paragraf Pembuka",
    defaultValue:
      "Warung kopi tradisional dengan aroma asap kayu pilihan dan biji kopi lokal yang disangrai dengan tangan.",
    multiline: true,
  },
  { key: "h4", label: "Teks Jam Seduh", defaultValue: "16.00 — 01.00 WIB" },
  { key: "h5", label: "Ringkasan Alamat", defaultValue: "Jl. Rimba Kopi No. 12, Sleman" },
  { key: "h6", label: "Judul Bagian Filosofi", defaultValue: "Kenapa Kayu Bakar?" },
  {
    key: "h7",
    label: "Isi Paragraf Filosofi",
    defaultValue: "Di Starbud, kami memanggang biji kopi menggunakan kayu bakar.",
    multiline: true,
  },
  {
    key: "h8",
    label: "Teks Tombol Tautan",
    defaultValue: "Mengenal proses sangrai →",
  },
];

export default function AdminHomePage() {
  return (
    <SettingsFormPage
      title="Kelola Tampilan Beranda"
      subtitle="Perbarui teks utama yang tampil di halaman depan website (judul utama langsung berubah di Beranda)."
      fields={HOME_FIELDS}
    />
  );
}
