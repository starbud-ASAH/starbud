"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminFilePicker, AdminNotice } from "@/components/admin/ui";
import { DEFAULT_SITE_SETTINGS, IMAGES } from "@/lib/data";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";

const SAVED_SETTING_KEYS = [
  "g1",
  "g2",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
  "h4",
  "h5",
  "l7",
] as const;

type SavedSettingKey = (typeof SAVED_SETTING_KEYS)[number];
type PreviewFieldKey =
  | "headerTagline"
  | "routeCta"
  | "footerExtra"
  | "footerLayout";

function PortalField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  type = "text",
  readOnly = false,
  wide = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  multiline?: boolean;
  rows?: number;
  type?: "text" | "tel" | "url";
  readOnly?: boolean;
  wide?: boolean;
  hint?: string;
}) {
  return (
    <div className={`settings-form-field${wide ? " is-wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          readOnly={readOnly}
          onChange={
            onChange
              ? (event) => onChange(event.currentTarget.value)
              : undefined
          }
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          readOnly={readOnly}
          onChange={
            onChange
              ? (event) => onChange(event.currentTarget.value)
              : undefined
          }
        />
      )}
      {hint ? <small className="settings-portal-hint">{hint}</small> : null}
    </div>
  );
}

function PortalSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="home-editor-card settings-portal-card">
      <header className="home-editor-heading settings-portal-heading">
        <span className="settings-portal-number" aria-hidden="true">
          {number}
        </span>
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
  const [draft, setDraft] = useState<Partial<Record<SavedSettingKey, string>>>(
    {},
  );
  const [previewFields, setPreviewFields] = useState<
    Record<PreviewFieldKey, string>
  >({
    headerTagline: "KOPI KAYU BAKAR · CITRA NIAGA",
    routeCta: "LIHAT RUTE",
    footerExtra: "ARSIP RASA NUSANTARA · SAMARINDA",
    footerLayout: "normal",
  });
  const [chatWidgetEnabled, setChatWidgetEnabled] = useState(true);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState("");
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);

  useEffect(() => {
    if (!logoPreview) return;
    return () => URL.revokeObjectURL(logoPreview);
  }, [logoPreview]);

  const getSavedValue = (key: SavedSettingKey) =>
    draft[key] ?? saved[key] ?? DEFAULT_SITE_SETTINGS[key];

  const updateSavedValue = (key: SavedSettingKey, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const updatePreviewField = (key: PreviewFieldKey, value: string) => {
    setPreviewFields((current) => ({ ...current, [key]: value }));
  };

  const saveAllSettings = () => {
    const next = { ...saved };
    for (const key of SAVED_SETTING_KEYS) {
      next[key] = getSavedValue(key);
    }

    if (!saveSiteSettings(next)) {
      setStatusIsError(true);
      setStatus("Gagal menyimpan pengaturan. Coba lagi.");
      return;
    }

    setDraft({});
    setStatusIsError(false);
    setStatus("Pengaturan yang didukung berhasil disimpan.");
    window.setTimeout(() => setStatus(""), 2600);
  };

  const selectLogoPreview = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setStatusIsError(true);
      setStatus("Pilih file gambar untuk pratinjau logo.");
      return;
    }

    setLogoPreview(URL.createObjectURL(file));
    setLogoFileName(file.name);
    setStatus("");
  };

  return (
    <AdminPage
      title="Pengaturan Header, Footer & Identitas Web"
      description="Kelola identitas, konten footer, dan tautan website."
      className="settings-portal-page"
      action={
        <Link className="btn o" href="/">
          Lihat Website
        </Link>
      }
    >
      <div className="settings-portal-sections">
        <PortalSection
          number="01"
          title="Header & Identitas Portal"
          description="Identitas brand dan elemen header website."
        >
          <div className="settings-portal-grid">
            <div className="settings-portal-logo">
              <div className="settings-portal-logo-preview">
                <Image
                  src={logoPreview ?? IMAGES.logo}
                  alt="Pratinjau logo Starbud"
                  width={68}
                  height={68}
                  unoptimized
                />
              </div>
              <div className="settings-portal-logo-picker">
                <AdminFilePicker
                  id="settings-logo-preview"
                  label="Logo & Lambang Portal"
                  buttonText="Pilih Logo"
                  hint="Pratinjau lokal saja; belum tersedia penyimpanan logo."
                  onChange={selectLogoPreview}
                />
                {logoFileName ? (
                  <small className="settings-portal-hint">
                    Pilihan: {logoFileName}
                  </small>
                ) : null}
                {logoPreview ? (
                  <button
                    className="btn o settings-portal-reset-logo"
                    type="button"
                    onClick={() => {
                      setLogoPreview(null);
                      setLogoFileName("");
                    }}
                  >
                    Reset pratinjau
                  </button>
                ) : null}
              </div>
            </div>
            <div className="settings-portal-ui-field">
              <PortalField
                id="settings-header-tagline"
                label="Sub-Tagline Header"
                value={previewFields.headerTagline}
                onChange={(value) =>
                  updatePreviewField("headerTagline", value)
                }
                hint="UI saja—belum ada field penyimpanan khusus."
              />
            </div>
            <PortalField
              id="settings-brand-name"
              label="Nama Brand / Kedai"
              value={getSavedValue("g1")}
              onChange={(value) => updateSavedValue("g1", value)}
            />
            <PortalField
              id="settings-status-badge"
              label="Status Badge Operasional"
              value={getSavedValue("g3")}
              onChange={(value) => updateSavedValue("g3", value)}
            />
            <div className="settings-portal-ui-field">
              <PortalField
                id="settings-route-cta"
                label="Teks Tombol CTA Rute Header"
                value={previewFields.routeCta}
                onChange={(value) => updatePreviewField("routeCta", value)}
                hint="UI saja—belum ada pengaturan CTA header di penyimpanan."
              />
            </div>
          </div>
        </PortalSection>

        <PortalSection
          number="02"
          title="Pengaturan Konten Footer"
          description="Atur teks dan informasi footer yang digunakan website."
        >
          <div className="settings-portal-grid">
            <PortalField
              id="settings-footer-brand"
              label="Brand Footer"
              value={getSavedValue("g1")}
              readOnly
              hint="Mengikuti Nama Brand pada bagian Header & Identitas Portal."
            />
            <PortalField
              id="settings-footer-tagline"
              label="Tagline Footer"
              value={getSavedValue("g2")}
              onChange={(value) => updateSavedValue("g2", value)}
            />
            <div className="settings-portal-ui-field">
              <PortalField
                id="settings-footer-extra"
                label="Tagline Tambahan Kanan Bawah"
                value={previewFields.footerExtra}
                onChange={(value) => updatePreviewField("footerExtra", value)}
                hint="UI saja—teks footer kanan bawah belum dapat disimpan."
              />
            </div>
            <PortalField
              id="settings-footer-quote"
              label="Headline / Kutipan Filosofis Footer"
              value={getSavedValue("g4")}
              onChange={(value) => updateSavedValue("g4", value)}
            />
            <PortalField
              id="settings-footer-hours"
              label="Jam Operasional Footer"
              value={getSavedValue("h4")}
              onChange={(value) => updateSavedValue("h4", value)}
            />
            <PortalField
              id="settings-footer-description"
              label="Deskripsi & Filosofi Footer"
              value={getSavedValue("g5")}
              onChange={(value) => updateSavedValue("g5", value)}
              multiline
              rows={4}
            />
            <PortalField
              id="settings-footer-address"
              label="Alamat Ringkas Footer"
              value={getSavedValue("h5")}
              onChange={(value) => updateSavedValue("h5", value)}
            />
            <div className="settings-form-field settings-portal-ui-field">
              <label htmlFor="settings-footer-layout">
                Tata Letak Kolom Footer
              </label>
              <select
                id="settings-footer-layout"
                value={previewFields.footerLayout}
                onChange={(event) =>
                  updatePreviewField("footerLayout", event.currentTarget.value)
                }
              >
                <option value="normal">
                  Normal — logo &amp; filosofi kiri, info kanan
                </option>
                <option value="compact">Ringkas — empat kolom seimbang</option>
                <option value="centered">Terpusat — identitas di tengah</option>
              </select>
              <small className="settings-portal-hint">
                UI saja—layout footer belum memiliki pengaturan tersimpan.
              </small>
            </div>
          </div>
        </PortalSection>

        <PortalSection
          number="03"
          title="Fitur Publik Terintegrasi & Tautan"
          description="Tautan kontak yang saat ini tersambung ke website."
        >
          <div className="settings-portal-grid">
            <div className="settings-portal-toggle-row">
              <div>
                <strong>Widget Mengambang “Tanya Kopi AI”</strong>
                <small>
                  Status ini hanya pratinjau; widget publik belum dapat
                  dikendalikan dari pengaturan.
                </small>
              </div>
              <div className="settings-portal-toggle-control">
                <button
                  className={`settings-portal-switch${chatWidgetEnabled ? " is-on" : ""}`}
                  type="button"
                  role="switch"
                  aria-checked={chatWidgetEnabled}
                  aria-label="Pratinjau status widget Tanya Kopi AI"
                  onClick={() => setChatWidgetEnabled((enabled) => !enabled)}
                >
                  <span />
                </button>
                <span>{chatWidgetEnabled ? "Aktif" : "Nonaktif"}</span>
                <span className="settings-portal-ui-badge">UI saja</span>
              </div>
            </div>
            <PortalField
              id="settings-whatsapp"
              label="Nomor WhatsApp Kasir / Owner"
              value={getSavedValue("l7")}
              onChange={(value) => updateSavedValue("l7", value)}
              type="tel"
            />
            <PortalField
              id="settings-instagram"
              label="Akun Instagram Resmi"
              value={getSavedValue("g6")}
              onChange={(value) => updateSavedValue("g6", value)}
            />
            <PortalField
              id="settings-google-maps"
              label="Tautan Google Maps Rute Wisata Citra Niaga"
              value={getSavedValue("g7")}
              onChange={(value) => updateSavedValue("g7", value)}
              type="url"
              wide
            />
          </div>
        </PortalSection>
      </div>

      <div className="settings-portal-save">
        <button className="btn d" type="button" onClick={saveAllSettings}>
          Simpan Semua Pengaturan
        </button>
        <p>
          Hanya pengaturan yang sudah didukung penyimpanan yang akan disimpan.
          Field bertanda “UI saja” tidak mengubah website.
        </p>
      </div>
      {status ? (
        <AdminNotice tone={statusIsError ? "error" : "success"}>
          {status}
        </AdminNotice>
      ) : null}
    </AdminPage>
  );
}
