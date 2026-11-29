"use client";

import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const STORY_FIELDS: SettingsField[] = [
  {
    key: "s1",
    label: "Judul Cerita",
    defaultValue: "Mengenal Kopi Starbud Lebih Dekat",
  },
  {
    key: "s2",
    label: "Kutipan Falsafah",
    defaultValue:
      "Proses sederhana dan cara tradisional menjadi bagian dari setiap sajian kopi Starbud.",
  },
  {
    key: "s3",
    label: "Paragraf Cerita Kedai",
    defaultValue:
      "Starbud menghadirkan sajian kopi dengan cara tradisional yang tetap dipertahankan.",
    multiline: true,
  },
  {
    key: "s4",
    label: "Tahap 1–5 (judul, pisahkan |)",
    defaultValue:
      "Biji Kopi Pilihan|Sangrai Kayu Bakar|Penggilingan Bubuk Segar|Peracikan & Penyeduhan Langsung|Siap Disajikan di Meja Ulin",
  },
  {
    key: "s5",
    label: "Slogan Penutup",
    defaultValue: "Satu Proses, Satu Cangkir Cerita.",
  },
  {
    key: "s6",
    label: "Deskripsi Singkat Penutup",
    defaultValue:
      "Begitulah perjalanan kopi Starbud, dari proses sangrai kayu bakar hingga menjadi sajian.",
    multiline: true,
  },
];

export default function AdminStoryPage() {
  return (
    <SettingsFormPage
      title="Kelola Cerita Kopi"
      subtitle="Kelola teks narasi, alur proses sangrai kayu bakar, dan penutup cerita."
      fields={STORY_FIELDS}
    />
  );
}
