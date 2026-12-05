"use client";

import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const SET_FIELDS: SettingsField[] = [
  { key: "g1", label: "Nama brand", defaultValue: "STARBUD" },
  {
    key: "g2",
    label: "Tag lokasi",
    defaultValue: "Citra Niaga · Samarinda",
  },
  {
    key: "g4",
    label: "Kutipan footer",
    defaultValue: "Selalu hangat saat senja berlabuh di tepian Mahakam.",
  },
  {
    key: "g5",
    label: "Deskripsi footer",
    defaultValue:
      "Merawat tradisi tongkrongan warkop bersahaja lewat sangrai kayu arang.",
    multiline: true,
  },
  {
    key: "g6",
    label: "Instagram",
    defaultValue: "@warkopstarbud",
  },
  {
    key: "g7",
    label: "Tautan Google Maps",
    defaultValue: "https://maps.google.com/?q=Citra+Niaga+Samarinda+Warkop+Starbud",
  },
];

export default function AdminSetPage() {
  return (
    <SettingsFormPage
      title="Pengaturan Website"
      subtitle="Identitas, tautan, dan teks global."
      fields={SET_FIELDS}
    />
  );
}
