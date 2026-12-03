"use client";

import { useState } from "react";
import { IMAGES, STORY_STEPS } from "@/lib/data";
import {
  type StoryStepRecord,
  saveStorySteps,
  useStorySteps,
} from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";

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
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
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

  const removeStep = (index: number) => {
    setDraft((prev) => (prev ?? source).filter((_, i) => i !== index));
  };

  const handleUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    setStatus("");
    setStatusIsError(false);
    try {
      const url = await imageFileToPublicUrl(file, "cerita");
      patchStep(index, { mediaUrl: url });
      setStatus("Foto tahap siap disimpan.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error ? error.message : "Gagal mengunggah gambar.",
      );
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus("");
    setStatusIsError(false);
    const ok = await saveStorySteps(
      items.map((step, index) => ({ ...step, urutan: index + 1 })),
    );
    setSaving(false);
    setStatusIsError(!ok);
    if (ok) setDraft(null);
    setStatus(ok ? "✓ Tahapan cerita tersimpan" : "✕ Gagal menyimpan cerita");
  };

  return (
    <div className={`story-steps-editor${embedded ? " is-embedded" : ""}`}>
      {!embedded ? (
        <header className="story-step-heading">
          <div>
            <h3>Tahapan Proses Penyangraian</h3>
            <p>Atur urutan, teks, dan foto pada setiap tahapan kopi.</p>
          </div>
        </header>
      ) : null}

      <div className="story-step-list">
        {items.map((step, index) => (
          <details className="story-step-row" key={step.id}>
            <summary className="story-step-summary">
              <img src={step.mediaUrl} alt="" />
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
                    onClick={() => removeStep(index)}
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
                <img src={step.mediaUrl} alt={step.title} />
                <div>
                  <b>Foto Tahap</b>
                  <small>JPG, PNG, atau WebP, maksimal 10 MB.</small>
                  <label htmlFor={`story-image-${step.id}`}>
                    Ganti Foto
                    <input
                      id={`story-image-${step.id}`}
                      className="story-file-input"
                      type="file"
                      accept="image/*"
                      disabled={uploadingIndex !== null}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        if (file) void handleUpload(index, file);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>

      <div className="story-step-footer">
        <button type="button" className="btn o" onClick={addStep}>
          + Tambah Tahap
        </button>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan..." : "Simpan Tahapan"}
        </button>
      </div>
      {status ? (
        <p
          role={statusIsError ? "alert" : "status"}
          className={`story-editor-status${statusIsError ? " is-error" : ""}`}
        >
          {status}
        </p>
      ) : null}
    </div>
  );
}
