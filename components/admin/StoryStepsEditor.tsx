"use client";

import { useState } from "react";
import { IMAGES, MAX_STORY_STEPS, STORY_STEPS } from "@/lib/data";
import {
  type StoryStepRecord,
  saveStorySteps,
  useStorySteps,
} from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import { useAdminConfirm } from "./confirm";
import { useAdminToast } from "./toast";
import { AdminFilePicker } from "./ui";

function fallbackSteps(): StoryStepRecord[] {
  return STORY_STEPS.map((step, index) => ({
    id: index + 1,
    title: step.title,
    subtitle: step.subtitle,
    description: step.description,
    footer: step.footer,
    mediaUrl: IMAGES[step.image],
    urutan: index + 1,
  }));
}

export function StoryStepsEditor({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const steps = useStorySteps();
  const [draft, setDraft] = useState<StoryStepRecord[] | null>(null);
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const source = steps.length ? steps : fallbackSteps();
  const items = draft ?? source;

  const patchStep = (index: number, patch: Partial<StoryStepRecord>) => {
    setDraft((prev) =>
      (prev ?? source).map((step, i) =>
        i === index ? { ...step, ...patch } : step,
      ),
    );
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    if (index + direction < 0 || index + direction >= items.length) return;
    setDraft((prev) => {
      const next = [...(prev ?? source)];
      [next[index], next[index + direction]] = [
        next[index + direction],
        next[index],
      ];
      return next;
    });
  };

  const addStep = () => {
    setDraft((prev) => {
      const base = prev ?? source;
      if (base.length >= MAX_STORY_STEPS) return base;
      return [
        ...base,
        {
          id: -Date.now(),
          title: "Tahap Baru",
          subtitle: "Subjudul",
          description: "",
          footer: "",
          mediaUrl: IMAGES.p1,
          urutan: base.length + 1,
        },
      ];
    });
  };

  const removeStep = async (index: number) => {
    const confirmed = await askConfirm({
      title: "Hapus tahap?",
      message: `Tahap ${index + 1} akan dihapus dari urutan proses. Perubahan baru berlaku setelah kamu menekan “Simpan tahapan”.`,
      confirmLabel: "Hapus tahap",
    });
    if (!confirmed) return;
    setDraft((prev) => (prev ?? source).filter((_, i) => i !== index));
    toast.info("Tahap dihapus dari daftar. Simpan tahapan untuk menerapkan perubahan.");
  };

  const handleUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    try {
      const url = await imageFileToPublicUrl(file, "cerita");
      patchStep(index, { mediaUrl: url });
      toast.info("Gambar siap. Simpan tahapan untuk menerapkannya.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? `Gagal mengunggah gambar: ${error.message}`
          : "Gagal mengunggah gambar.",
      );
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await saveStorySteps(
      items.map((step, index) => ({ ...step, urutan: index + 1 })),
    );
    setSaving(false);
    if (ok) {
      setDraft(null);
      toast.success("Tahapan berhasil disimpan.");
      return;
    }
    toast.error("Tahapan gagal disimpan. Periksa koneksi lalu coba lagi.");
  };

  return (
    <div className={`story-steps-editor${embedded ? " is-embedded" : ""}`}>
      {!embedded ? (
        <header className="story-step-heading">
          <div>
            <h3>Tahapan proses kopi</h3>
            <p>Urutan, teks, dan foto tiap tahap.</p>
          </div>
        </header>
      ) : null}

      <div className="story-step-list">
        {items.map((step, index) => (
          <details className="story-step-row" key={step.id}>
            <summary className="story-step-summary">
              <img src={step.mediaUrl} alt="" loading="lazy" decoding="async" />
              <span className="story-step-summary-copy">
                <b>{step.title || `Tahap ${index + 1}`}</b>
                <small>{step.subtitle}</small>
              </span>
              <svg
                className="story-step-edit-icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
              </svg>
            </summary>
            <div className="story-step-editor-fields">
              <div className="story-step-toolbar">
                <span>Tahap {String(index + 1).padStart(2, "0")}</span>
                <div>
                  <button
                    type="button"
                    className="story-icon-button"
                    aria-label={`Pindahkan tahap ${index + 1} ke atas`}
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="story-icon-button"
                    aria-label={`Pindahkan tahap ${index + 1} ke bawah`}
                    onClick={() => moveStep(index, 1)}
                    disabled={index === items.length - 1}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="story-icon-button is-danger"
                    aria-label={`Hapus tahap ${index + 1}`}
                    onClick={() => void removeStep(index)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="story-step-input-grid">
                <div>
                  <label htmlFor={`story-title-${step.id}`}>Judul Tahap</label>
                  <input
                    id={`story-title-${step.id}`}
                    value={step.title}
                    onChange={(event) =>
                      patchStep(index, { title: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor={`story-subtitle-${step.id}`}>Subjudul</label>
                  <input
                    id={`story-subtitle-${step.id}`}
                    value={step.subtitle}
                    onChange={(event) =>
                      patchStep(index, { subtitle: event.target.value })
                    }
                  />
                </div>
                <div className="story-step-field-wide">
                  <label htmlFor={`story-desc-${step.id}`}>Deskripsi</label>
                  <textarea
                    id={`story-desc-${step.id}`}
                    rows={2}
                    value={step.description}
                    onChange={(event) =>
                      patchStep(index, { description: event.target.value })
                    }
                  />
                </div>
                <div className="story-step-field-wide">
                  <label htmlFor={`story-footer-${step.id}`}>
                    Catatan Kaki
                  </label>
                  <input
                    id={`story-footer-${step.id}`}
                    value={step.footer}
                    onChange={(event) =>
                      patchStep(index, { footer: event.target.value })
                    }
                  />
                </div>
              </div>

                <div className="story-step-image-field">
                  <img src={step.mediaUrl} alt={step.title} loading="lazy" decoding="async" />
                  <AdminFilePicker
                    id={`story-image-${step.id}`}
                    label="Ganti foto"
                    disabled={uploadingIndex !== null}
                    onChange={(file) => void handleUpload(index, file)}
                  />
                </div>
            </div>
          </details>
        ))}
      </div>

      <div className="story-step-footer">
        <button
          type="button"
          className="btn o"
          onClick={addStep}
          disabled={
            saving ||
            uploadingIndex !== null ||
            items.length >= MAX_STORY_STEPS
          }
        >
          {items.length >= MAX_STORY_STEPS
            ? `Maksimal ${MAX_STORY_STEPS} tahap`
            : "Tambah tahap"}
        </button>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan" : "Simpan tahapan"}
        </button>
      </div>
    </div>
  );
}
