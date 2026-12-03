"use client";

import { useState, type ReactNode } from "react";
import { AdminPage } from "./AdminShell";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";

export interface SettingsField {
  key: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
  type?: "image";
}

export function SettingsFormPage({
  title,
  subtitle,
  fields,
  children,
}: {
  title: string;
  subtitle: string;
  fields: SettingsField[];
  children?: ReactNode;
}) {
  const saved = useSiteSettings();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const getValue = (f: SettingsField) =>
    draft[f.key] ?? saved[f.key] ?? f.defaultValue;

  const handleSave = () => {
    const next = { ...saved };
    for (const f of fields) {
      next[f.key] = getValue(f);
    }
    if (!saveSiteSettings(next)) {
      setStatusIsError(true);
      setStatus("✕ Gagal menyimpan. Periksa ruang penyimpanan browser.");
      return;
    }
    setDraft({});
    setStatusIsError(false);
    setStatus("✓ Perubahan tersimpan");
    window.setTimeout(() => setStatus(""), 2200);
  };

  const handleImageSelect = async (key: string, file: File) => {
    setUploadingImage(true);
    setStatus("");
    setStatusIsError(false);
    try {
      const image = await imageFileToPublicUrl(
        file,
        key === "h9" ? "hero" : "settings",
      );
      setDraft((prev) => ({ ...prev, [key]: image }));
      setStatus("✓ Gambar siap disimpan. Klik Simpan Perubahan untuk menerapkan.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengolah gambar.";
      setStatusIsError(true);
      setStatus(`✕ ${message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <AdminPage
      title={title}
      action={
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={uploadingImage}
        >
          ✓ Simpan Perubahan
        </button>
      }
    >
      <p style={{ color: "#57534e" }}>{subtitle}</p>
      <div className="pn" style={{ marginTop: 16 }}>
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`field-${f.key}`}>{f.label}</label>
            {f.type === "image" ? (
              <div style={{ display: "grid", gap: 8, maxWidth: 560 }}>
                <img
                  src={getValue(f) || f.defaultValue}
                  alt={`Pratinjau ${f.label}`}
                  style={{
                    width: "100%",
                    height: 220,
                    objectFit: "cover",
                    borderRadius: 12,
                    border: "1px solid #d6d3d1",
                    background: "#f6f4f1",
                  }}
                />
                <input
                  id={`field-${f.key}`}
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void handleImageSelect(f.key, file);
                  }}
                />
                <small style={{ color: "#57534e" }}>
                  JPG, PNG, atau WebP. Maksimal 10 MB; gambar akan dikompresi
                  lalu diunggah ke Supabase Storage.
                </small>
              </div>
            ) : f.multiline ? (
              <textarea
                id={`field-${f.key}`}
                rows={3}
                value={getValue(f)}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            ) : (
              <input
                id={`field-${f.key}`}
                value={getValue(f)}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            )}
          </div>
        ))}
      </div>
      {children}
      {status ? (
        <p
          id="ts"
          aria-live="polite"
          style={{
            color: statusIsError ? "#b42318" : "#1f9d6e",
            marginTop: 10,
          }}
        >
          {status}
        </p>
      ) : null}
    </AdminPage>
  );
}
