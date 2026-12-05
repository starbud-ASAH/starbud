"use client";

import { SettingsFormPage, type SettingsField } from "@/components/admin/SettingsFormPage";

const LOC_FIELDS: SettingsField[] = [
  {
    key: "l1",
    label: "Alamat lengkap",
    defaultValue: "Jl. Rimba Kopi No. 12, Kawasan Budaya, Sleman, DI Yogyakarta",
    multiline: true,
  },
  {
    key: "l2",
    label: "Patokan dan arah",
    defaultValue:
      "100m timur Gapura Gerbang Rimba, samping sanggar ukir bambu.",
  },
  { key: "l3", label: "Koordinat GPS", defaultValue: "-6.2088, 106.8456" },
  { key: "l4", label: "Senin — Kamis", defaultValue: "16.00 — 01.00 WIB" },
  { key: "l5", label: "Jumat", defaultValue: "16.30 — 01.30 WIB" },
  { key: "l6", label: "Sabtu & Minggu", defaultValue: "16.00 — 02.00 WIB" },
  {
    key: "l7",
    label: "WhatsApp",
    defaultValue: "+62 812-5890-1989",
  },
  {
    key: "l8",
    label: "Fasilitas (pisahkan |)",
    defaultValue:
      "WiFi Cepat & Stabil|Area Duduk Nyaman|Colokan Listrik di Setiap Area|Ruangan Ber-AC",
  },
];

export default function AdminLocPage() {
  return (
    <SettingsFormPage
      title="Lokasi & Informasi Kedai"
      subtitle="Alamat, jam buka, dan fasilitas kedai."
      fields={LOC_FIELDS}
    />
  );
}
