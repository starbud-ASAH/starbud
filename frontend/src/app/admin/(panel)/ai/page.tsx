"use client";

import { useEffect, useRef, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminConfirm } from "@/components/admin/confirm";
import { useAdminToast } from "@/components/admin/toast";
import {
  AdminFilePicker,
  AdminNotice,
} from "@/components/admin/ui";
import { generateContentIdea } from "@/lib/api/client";
import { AI_AUDIENCES, AI_FORMATS } from "@/lib/data";
import {
  refreshAiArchive,
  removeAiArchive,
  prependAiArchive,
  useAiArchive,
  type AiArchiveDraft,
} from "@/lib/storage";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function splitCaption(raw: string) {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([\s\S]*?)((?:\s*#[^\s#]+)+)\s*$/);
  if (!match) return { caption: trimmed, hashtags: "" };
  return { caption: match[1].trim(), hashtags: match[2].trim() };
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AiChoiceFilter({
  label,
  iconPath,
  options,
  value,
  onChange,
}: {
  label: string;
  iconPath: string;
  options: readonly string[];
  value: number;
  onChange: (index: number) => void;
}) {
  return (
    <fieldset className="ai-filter-group">
      <legend className="ai-filter-legend">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={iconPath} />
        </svg>
        {label}
      </legend>
      <div className="ad-choice-row">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            className="ad-choice"
            aria-pressed={value === index}
            onClick={() => onChange(index)}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function AdminAiPage() {
  const archive = useAiArchive();
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const [topic, setTopic] = useState(
    "Ajak mahasiswa nugas malam minggu sambil ngopi tubruk arang diskon pisang goreng",
  );
  const [audienceIdx, setAudienceIdx] = useState(0);
  const [formatIdx, setFormatIdx] = useState(1);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<AiArchiveDraft | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [deletingArchiveId, setDeletingArchiveId] = useState<string | null>(
    null,
  );
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    void refreshAiArchive().catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isArchiveOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsArchiveOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isArchiveOpen]);

  const handleSelectImage = (file: File) => {
    setError(null);
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Format gambar harus JPG, PNG, WEBP, atau GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Ukuran gambar maksimal 10 MB.");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    setImageFile(file);
    setGenerated(null);
  };

  const handleRemoveImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setImagePreview(null);
    setImageFile(null);
    setGenerated(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!imageFile) {
      setError("Pilih gambar produk atau konten terlebih dahulu.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    try {
      const format = AI_FORMATS[formatIdx] ?? AI_FORMATS[0];
      const brief = [
        `Topik promosi: ${topic.trim() || "Kopi dan suasana Warkop Starbud"}`,
        `Audiens: ${AI_AUDIENCES[audienceIdx] ?? AI_AUDIENCES[0]}`,
        `Format: ${format}`,
      ].join("\n");
      const result = await generateContentIdea(imageFile, brief);
      const { caption, hashtags } = splitCaption(result.caption);
      setGenerated({
        h: topic.trim() || "Ide konten dari gambar",
        c: caption || result.caption,
        t: hashtags,
        f: format,
      });
      toast.success("Ide konten berhasil dibuat.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal membuat ide konten. Coba lagi.";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(
        `${generated.c}${generated.t ? `\n\n${generated.t}` : ""}`,
      );
      toast.success("Naskah berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin. Pilih teks lalu salin manual.");
    }
  };

  const handleArchive = async () => {
    if (!generated) return;
    setIsArchiving(true);
    try {
      await prependAiArchive(generated);
      toast.success("Ide berhasil disimpan di arsip.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menyimpan ide ke arsip.",
      );
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDeleteArchive = async (item: (typeof archive)[number]) => {
    const confirmed = await askConfirm({
      title: "Hapus ide dari arsip?",
      message: `Ide “${item.h}” akan dihapus dari arsip konten.`,
      confirmLabel: "Hapus ide",
    });
    if (!confirmed) return;
    setDeletingArchiveId(item.id);
    try {
      await removeAiArchive(item.id);
      toast.success("Ide berhasil dihapus dari arsip.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menghapus ide dari arsip.",
      );
    } finally {
      setDeletingArchiveId(null);
    }
  };

  return (
    <AdminPage
      title="Ide Konten"
      action={
        <button
          type="button"
          className="ai-archive-trigger"
          onClick={() => setIsArchiveOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isArchiveOpen}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 7.5h7l2 2H21v10H3z" />
            <path d="M3 7.5V5h7l2 2.5" />
          </svg>
          Arsip
          <span>{archive.length}</span>
        </button>
      }
    >
      <div className="ai-flow">
        <section className="pn ai-compose">
          <header className="ai-block-head">
            <h3>Bahan konten</h3>
          </header>

          <AdminFilePicker
            id="ai-image"
            label="Gambar"
            buttonText={imageFile ? "Ganti gambar" : "Pilih gambar"}
            hint="JPG, PNG, WEBP, atau GIF · maks. 10 MB"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={isGenerating}
            onChange={handleSelectImage}
          />

          {imagePreview ? (
            <div className="ai-upload-preview">
              <div
                className="ai-image-preview"
                role="img"
                aria-label={imageFile?.name ?? "Pratinjau gambar"}
                style={{ backgroundImage: `url("${imagePreview}")` }}
              />
              <div className="ai-upload-meta">
                <strong>{imageFile?.name}</strong>
                <span>
                  {imageFile ? formatFileSize(imageFile.size) : "Gambar siap"}
                </span>
                <button
                  type="button"
                  className="ai-remove-image"
                  onClick={handleRemoveImage}
                  disabled={isGenerating}
                >
                  Hapus gambar
                </button>
              </div>
            </div>
          ) : null}

          <label className="ai-field-label" htmlFor="ai-topic">
            Topik
          </label>
          <textarea
            id="ai-topic"
            rows={3}
            maxLength={300}
            value={topic}
            placeholder="Contoh: promo kopi susu untuk mahasiswa"
            onChange={(event) => setTopic(event.target.value)}
          />
          <div className="ai-field-meta">
            <span>{topic.length}/300</span>
          </div>

          <div className="ai-choice-fields">
            <AiChoiceFilter
              label="Filter audiens"
              iconPath="M4 5h16l-6 7v6l-4 2v-8L4 5Z"
              options={AI_AUDIENCES}
              value={audienceIdx}
              onChange={setAudienceIdx}
            />

            <AiChoiceFilter
              label="Format konten"
              iconPath="M4 5h16v4H4zM4 12h10v7H4zM17 12h3v7h-3z"
              options={AI_FORMATS}
              value={formatIdx}
              onChange={setFormatIdx}
            />
          </div>

          <div className="ai-submit-row">
            <button
              type="button"
              className="btn d ai-generate-button"
              onClick={() => void handleGenerate()}
              disabled={isGenerating}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
                <path d="m18 14 .9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14Z" />
              </svg>
              {isGenerating ? "Menyusun caption..." : "Buat ide konten"}
            </button>
          </div>
        </section>

        {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}

        {generated ? (
          <section
            className="pn ai-result-panel"
            aria-live="polite"
            aria-busy={isGenerating}
          >
            <header className="ai-result-head">
              <h3>Hasil</h3>
              <span className="ai-result-badge">{generated.f}</span>
            </header>

            <div className="ai-result-content">
              <label className="ai-field-label" htmlFor="ai-caption">
                Caption
              </label>
              <textarea
                id="ai-caption"
                className="ai-result-textarea"
                rows={8}
                maxLength={4000}
                value={generated.c}
                onChange={(event) =>
                  setGenerated((current) =>
                    current ? { ...current, c: event.target.value } : current,
                  )
                }
              />

              <label className="ai-field-label" htmlFor="ai-hashtags">
                Hashtag
              </label>
              <input
                id="ai-hashtags"
                className="ai-result-input"
                maxLength={1000}
                value={generated.t}
                placeholder="#Starbud #KopiSusu"
                onChange={(event) =>
                  setGenerated((current) =>
                    current ? { ...current, t: event.target.value } : current,
                  )
                }
              />

              <div className="ai-result-actions">
                <button
                  type="button"
                  className="btn o"
                  onClick={() => void handleCopy()}
                >
                  Salin
                </button>
                <button
                  type="button"
                  className="btn o"
                  onClick={() => void handleGenerate()}
                  disabled={isGenerating}
                >
                  {isGenerating ? "Membuat..." : "Buat ulang"}
                </button>
                <button
                  type="button"
                  className="btn d"
                  onClick={() => void handleArchive()}
                  disabled={isArchiving}
                >
                  {isArchiving ? "Menyimpan..." : "Simpan ke arsip"}
                </button>
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {isArchiveOpen ? (
        <div
          className="ai-archive-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsArchiveOpen(false);
            }
          }}
        >
          <section
            className="ai-archive-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-archive-title"
          >
            <header className="ai-archive-header">
              <div>
                <h3 id="ai-archive-title">Arsip ide</h3>
                <p>{archive.length} tersimpan.</p>
              </div>
              <button
                type="button"
                className="ai-archive-close"
                aria-label="Tutup arsip"
                onClick={() => setIsArchiveOpen(false)}
              >
                ×
              </button>
            </header>
            {archive.length ? (
              <div className="ai-archive-list">
                {archive.map((item) => (
                  <article className="ai-archive-card" key={item.id}>
                    <div className="ai-archive-card-head">
                      <strong>{item.f}</strong>
                      <button
                        type="button"
                        className="ai-archive-delete"
                        disabled={deletingArchiveId === item.id}
                        onClick={() => void handleDeleteArchive(item)}
                      >
                        {deletingArchiveId === item.id
                          ? "Menghapus..."
                          : "Hapus"}
                      </button>
                    </div>
                    <p className="ai-archive-hook">{item.h}</p>
                    <p>{item.c}</p>
                    <p className="ai-archive-hashtags">{item.t}</p>
                  </article>
                ))}
              </div>
            ) : (
              <AdminNotice>Belum ada ide tersimpan.</AdminNotice>
            )}
          </section>
        </div>
      ) : null}
    </AdminPage>
  );
}
