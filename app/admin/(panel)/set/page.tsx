"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/toast";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";

const SAVED_SETTING_KEYS = ["g1", "g2", "g3", "g4", "g5"] as const;

type SavedSettingKey = (typeof SAVED_SETTING_KEYS)[number];

function PortalField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
}) {
  return (
    <div className={`settings-form-field${multiline ? " is-wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
      {hint ? <small className="settings-portal-hint">{hint}</small> : null}
    </div>
  );
}

function PortalSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="home-editor-card settings-portal-card">
      <header className="home-editor-heading settings-portal-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

export default function AdminSetPage() {
  const saved = useSiteSettings();
  const toast = useAdminToast();
  const [draft, setDraft] = useState<Partial<Record<SavedSettingKey, string>>>(
    {},
  );
  const [saving, setSaving] = useState(false);

  const getSavedValue = (key: SavedSettingKey) =>
    draft[key] ?? saved[key] ?? DEFAULT_SITE_SETTINGS[key];

  const updateSavedValue = (key: SavedSettingKey, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const saveAllSettings = async () => {
    if (saving) return;
    setSaving(true);
    const next = { ...saved };
    for (const key of SAVED_SETTING_KEYS) {
      next[key] = getSavedValue(key);
    }

    const ok = await saveSiteSettings(next);
    setSaving(false);
    if (!ok) {
      toast.error("Pengaturan gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }

    setDraft({});
    toast.success("Pengaturan berhasil disimpan.");
  };

  return (
    <AdminPage
      title="Pengaturan Website"
      description="Kelola identitas dan konten teks website."
      className="settings-portal-page"
      action={
        <Link
          className="btn o"
          href="/"
          target="_blank"
          rel="noreferrer"
        >
          Tinjau Website
        </Link>
      }
    >
      <div className="settings-portal-sections">
        <PortalSection
          title="Identitas Portal"
          description="Nama brand, tagline, dan status yang tampil di navigasi."
        >
          <div className="settings-portal-grid">
            <PortalField
              id="settings-brand-name"
              label="Nama Brand / Kedai"
              value={getSavedValue("g1")}
              onChange={(value) => updateSavedValue("g1", value)}
            />
            <PortalField
              id="settings-tagline"
              label="Tagline"
              value={getSavedValue("g2")}
              onChange={(value) => updateSavedValue("g2", value)}
            />
            <PortalField
              id="settings-status-badge"
              label="Status Badge Operasional"
              value={getSavedValue("g3")}
              onChange={(value) => updateSavedValue("g3", value)}
              hint="Contoh: Buka Sekarang · Sampai 17.00."
            />
          </div>
        </PortalSection>

        <PortalSection
          title="Konten Footer"
          description="Teks pendukung di bagian bawah website."
        >
          <div className="settings-portal-grid">
            <PortalField
              id="settings-footer-quote"
              label="Kutipan Footer"
              value={getSavedValue("g4")}
              onChange={(value) => updateSavedValue("g4", value)}
            />
            <PortalField
              id="settings-footer-description"
              label="Deskripsi Footer"
              value={getSavedValue("g5")}
              onChange={(value) => updateSavedValue("g5", value)}
              multiline
              rows={4}
            />
            <small className="settings-portal-hint">
              Alamat, jam operasional, dan tautan sosial media dikelola di menu
              Kelola Lokasi &amp; Info.
            </small>
          </div>
        </PortalSection>
      </div>

      <div className="settings-portal-save">
        <button
          className="btn d"
          type="button"
          disabled={saving}
          onClick={() => void saveAllSettings()}
        >
          {saving ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </AdminPage>
  );
}
