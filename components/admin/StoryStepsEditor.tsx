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

export function StoryStepsEditor() {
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
    setStatus(ok ? "✓ Langkah cerita tersimpan" : "✕ Gagal menyimpan cerita");
  };

  return (
    <div className="pn" style={{ marginTop: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3 style={{ fontWeight: 500 }}>Langkah Proses Kopi</h3>
          <p style={{ fontSize: 12, color: "#57534e" }}>
            Lima tahap ditampilkan berurutan pada halaman Cerita Kopi.
          </p>
        </div>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan..." : "Simpan Langkah"}
        </button>
      </div>

      {items.map((step, index) => (
        <div
          key={step.id}
          className="cc"
          style={{ marginTop: 12, padding: 12, display: "grid", gap: 8 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <b>Tahap {index + 1}</b>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="btn o"
                onClick={() => moveStep(index, -1)}
                disabled={index === 0}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => moveStep(index, 1)}
                disabled={index === items.length - 1}
              >
                ↓
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => removeStep(index)}
              >
                Hapus
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label htmlFor={`story-title-${index}`}>Judul</label>
              <input
                id={`story-title-${index}`}
                value={step.title}
                onChange={(e) => patchStep(index, { title: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor={`story-subtitle-${index}`}>Subjudul</label>
              <input
                id={`story-subtitle-${index}`}
                value={step.subtitle}
                onChange={(e) => patchStep(index, { subtitle: e.target.value })}
              />
            </div>
          </div>

          <label htmlFor={`story-desc-${index}`}>Deskripsi</label>
          <textarea
            id={`story-desc-${index}`}
            rows={2}
            value={step.description}
            onChange={(e) =>
              patchStep(index, { description: e.target.value })
            }
          />

          <label htmlFor={`story-footer-${index}`}>Catatan Kaki</label>
          <input
            id={`story-footer-${index}`}
            value={step.footer}
            onChange={(e) => patchStep(index, { footer: e.target.value })}
          />

          <label htmlFor={`story-image-${index}`}>Foto Tahap</label>
          <img
            src={step.mediaUrl}
            alt={step.title}
            style={{
              width: 120,
              height: 120,
              borderRadius: 999,
              objectFit: "cover",
              border: "1px solid #d6d3d1",
            }}
          />
          <input
            id={`story-image-${index}`}
            type="file"
            accept="image/*"
            disabled={uploadingIndex !== null}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void handleUpload(index, file);
            }}
          />
        </div>
      ))}

      <button type="button" className="btn o" onClick={addStep}>
        + Tambah Langkah
      </button>

      {status ? (
        <p
          aria-live="polite"
          style={{ color: statusIsError ? "#b42318" : "#1f9d6e", marginTop: 8 }}
        >
          {status}
        </p>
      ) : null}
    </div>
  );
}
