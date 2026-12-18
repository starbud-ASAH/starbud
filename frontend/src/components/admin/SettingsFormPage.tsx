"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AdminPage } from "./AdminShell";
import { useAdminToast } from "./toast";
import { AdminFilePicker } from "./ui";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";

export interface SettingsField {
  key: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
  rows?: number;
  type?: "image";
}

export interface SettingsSection {
  title: string;
  description: string;
  className?: string;
  badge?: string;
  icon?: ReactNode;
  variant?: "closing";
  imageActionInHeader?: boolean;
  fields: SettingsField[];
  previewImage?: string;
  previewImages?: string[];
  previewAlt?: string;
  rightContent?: ReactNode;
  content?: ReactNode;
}

export function SettingsFormPage({
  title,
  subtitle,
  fields,
  sections,
  publicLink,
  saveAtBottom = false,
  children,
}: {
  title: string;
  subtitle: string;
  fields?: SettingsField[];
  sections?: SettingsSection[];
  publicLink?: boolean;
  saveAtBottom?: boolean;
  children?: ReactNode;
}) {
  const saved = useSiteSettings();
  const toast = useAdminToast();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const allFields = sections
    ? sections.flatMap((section) => section.fields)
    : (fields ?? []);

  const getValue = (f: SettingsField) =>
    draft[f.key] ?? saved[f.key] ?? f.defaultValue;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const next = { ...saved };
    for (const f of allFields) {
      next[f.key] = getValue(f);
    }
    const ok = await saveSiteSettings(next);
    setSaving(false);
    if (!ok) {
      toast.error("Perubahan gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    setDraft({});
    toast.success("Perubahan berhasil disimpan.");
  };

  const handleImageSelect = async (key: string, file: File) => {
    setUploadingImage(true);
    try {
      const image = await imageFileToPublicUrl(
        file,
        key === "h9" ? "hero" : key === "h10" ? "cerita" : "settings",
      );
      setDraft((prev) => ({ ...prev, [key]: image }));
      toast.info("Gambar siap. Simpan perubahan untuk menerapkannya.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengolah gambar.";
      toast.error(`Gagal mengunggah gambar: ${message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const renderImagePicker = (field: SettingsField) => (
    <AdminFilePicker
      id={`field-${field.key}`}
      label={field.key === "h10" ? "Foto cerita" : "Foto"}
      buttonText="Ganti foto"
      disabled={uploadingImage}
      onChange={(file) => void handleImageSelect(field.key, file)}
    />
  );

  const renderImageInput = (field: SettingsField) => (
    <input
      id={`field-${field.key}`}
      className="story-file-input"
      type="file"
      accept="image/*"
      disabled={uploadingImage}
      onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void handleImageSelect(field.key, file);
      }}
    />
  );

  const renderImageField = (
    field: SettingsField,
    imagePickerInHeader = false,
  ) => (
    <div
      className={`settings-form-image${imagePickerInHeader ? " is-header-action" : ""}`}
    >
      <img
        src={getValue(field) || field.defaultValue}
        alt={`Pratinjau ${field.label}`}
        loading="lazy"
        decoding="async"
      />
      {imagePickerInHeader ? null : renderImagePicker(field)}
      {field.key === "h10" && draft[field.key] !== undefined ? (
        <button
          type="button"
          className="btn o"
          onClick={() => {
            setDraft((prev) => {
              const next = { ...prev };
              delete next[field.key];
              return next;
            });
          }}
        >
          Batalkan pilihan
        </button>
      ) : null}
    </div>
  );

  const renderField = (field: SettingsField) => (
    <div
      className={`settings-form-field${field.multiline ? " is-wide" : ""}`}
      key={field.key}
    >
      <label htmlFor={`field-${field.key}`}>{field.label}</label>
      {field.type === "image" ? (
        renderImageField(field)
      ) : field.multiline ? (
        <textarea
          id={`field-${field.key}`}
          rows={field.rows ?? 3}
          value={getValue(field)}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))
          }
        />
      ) : (
        <input
          id={`field-${field.key}`}
          value={getValue(field)}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))
          }
        />
      )}
    </div>
  );

  return (
    <AdminPage
      title={title}
      description={subtitle}
      action={
        <div className="settings-page-actions">
          {publicLink ? (
            <Link
              className="btn o"
              href="/"
              target="_blank"
              rel="noreferrer"
            >
              Tinjau website
            </Link>
          ) : null}
          {!saveAtBottom ? (
            <button
              type="button"
              className="btn d"
              onClick={() => void handleSave()}
              disabled={uploadingImage || saving}
            >
              {saving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          ) : null}
        </div>
      }
    >
      {sections ? (
        <div className="home-editor-sections">
          {sections.map((section) => {
            const imageField = section.fields.find(
              (field) => field.type === "image",
            );
            const textFields = section.fields.filter(
              (field) => field.type !== "image",
            );
            const hasPreview =
              Boolean(imageField) ||
              Boolean(section.previewImage) ||
              Boolean(section.previewImages?.length);
            const hasLayout =
              section.fields.length > 0 ||
              hasPreview ||
              Boolean(section.rightContent);
            const layoutClass = [
              "home-editor-layout",
              hasPreview && section.rightContent ? "has-right-content" : "",
              !hasPreview && section.rightContent ? "has-right-content-only" : "",
              !hasPreview && !section.rightContent ? "is-fields-only" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <section
                className={`home-editor-card${section.className ? ` ${section.className}` : ""}${section.variant ? ` is-${section.variant}` : ""}`}
                key={section.title}
              >
                <header className="home-editor-heading">
                  <div>
                    <h3>
                      {section.icon ? (
                        <span className="home-editor-heading-icon">
                          {section.icon}
                        </span>
                      ) : null}
                      {section.title}
                    </h3>
                    {section.description ? <p>{section.description}</p> : null}
                  </div>
                  {section.imageActionInHeader && imageField ? (
                    <label
                      className="home-editor-image-action"
                      htmlFor={`field-${imageField.key}`}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="3" y="4" width="14" height="12" rx="2" />
                        <circle cx="7.5" cy="8" r="1.2" />
                        <path d="m5 14 3.4-3.5 2.4 2.2 1.8-1.6L15 13" />
                      </svg>
                      Ganti foto
                      {renderImageInput(imageField)}
                    </label>
                  ) : section.badge ? (
                    <span className="home-editor-badge">{section.badge}</span>
                  ) : null}
                </header>
                {hasLayout ? (
                  <div className={layoutClass}>
                    {hasPreview ? (
                      <div className="home-editor-preview">
                        {imageField ? (
                          section.imageActionInHeader ? (
                            renderImageField(imageField, true)
                          ) : (
                            renderField(imageField)
                          )
                        ) : section.previewImages?.length ? (
                          <div className="home-editor-preview-collage">
                            {section.previewImages.map((src, index) => (
                              <img key={`${src}-${index}`} src={src} alt="" loading="lazy" decoding="async" />
                            ))}
                          </div>
                        ) : section.previewImage ? (
                          <img
                            src={section.previewImage}
                            alt={section.previewAlt ?? ""}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : null}
                      </div>
                    ) : null}
                    {textFields.length ? (
                      <div className="home-editor-fields">
                        {textFields.map(renderField)}
                      </div>
                    ) : null}
                    {section.rightContent ? (
                      <div className="home-editor-right-content">
                        {section.rightContent}
                      </div>
                    ) : null}
                  </div>
                ) : null}
                {section.content}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="pn settings-form-panel">
          {allFields.map(renderField)}
        </div>
      )}
      {children}
      {saveAtBottom ? (
        <div className="settings-page-footer-actions">
          <button
            type="button"
            className="btn d"
            onClick={() => void handleSave()}
            disabled={uploadingImage || saving}
          >
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      ) : null}
    </AdminPage>
  );
}
