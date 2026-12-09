"use client";

import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const SET_FIELDS: SettingsField[] = [
  { key: "g1", label: "Nama Brand / Kedai", defaultValue: "WARKOP STARBUD" },
  {
    key: "g2",
    label: "Sub-Tagline Header",
    defaultValue: "KOPI KAYU BAKAR • CITRA NIAGA",
  },
  {
    key: "g3",
    label: "Status Badge Operasional",
    defaultValue: "Buka Sekarang • 16.00 - 01.00 WITA",
  },
  {
    key: "g4",
    label: "Headline / Kutipan Footer",
    defaultValue: "Selalu hangat saat senja berlabuh di tepian Mahakam.",
  },
  {
    key: "g5",
    label: "Deskripsi Footer",
    defaultValue:
      "Merawat tradisi tongkrongan warkop bersahaja lewat sangrai kayu arang.",
    multiline: true,
  },
  { key: "g6", label: "Akun Instagram", defaultValue: "@warkopstarbud" },
  {
    key: "g7",
    label: "Tautan Google Maps",
    defaultValue: "https://maps.google.com/?q=Citra+Niaga+Samarinda+Warkop+Starbud",
  },
];

export default function AdminSetPage() {
  return (
    <SettingsFormPage
      title="Pengaturan Header, Footer & Identitas Web"
      subtitle="Kelola elemen global website publik Warkop Starbud."
      fields={SET_FIELDS}
    />
  );
}
