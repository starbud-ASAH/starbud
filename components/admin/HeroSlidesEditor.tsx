"use client";

import { useState } from "react";
import { HERO_SLIDES } from "@/lib/data";
import {
  type HeroSlideRecord,
  saveHeroSlidesData,
  useHeroSlides,
} from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";

function fallbackSlides(): HeroSlideRecord[] {
  return HERO_SLIDES.map((slide, index) => ({
    id: index + 1,
    src: slide.src,
    alt: slide.alt,
    urutan: index + 1,
    aktif: true,
  }));
}

export function HeroSlidesEditor({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const slides = useHeroSlides();
  const [draft, setDraft] = useState<HeroSlideRecord[] | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const source = slides.length ? slides : fallbackSlides();
  const items = draft ?? source;
  const selectedSlideIndex = Math.min(selectedIndex, Math.max(items.length - 1, 0));

  const patchSlide = (index: number, patch: Partial<HeroSlideRecord>) => {
    setDraft((prev) =>
      (prev ?? source).map((slide, i) =>
        i === index ? { ...slide, ...patch } : slide,
      ),
    );
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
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

  const addSlide = () => {
    setDraft((prev) => {
      const base = prev ?? source;
      return [
        ...base,
        {
          id: -Date.now(),
          src: HERO_SLIDES[0].src,
          alt: "",
          urutan: base.length + 1,
          aktif: true,
        },
      ];
    });
  };

  const removeSlide = (index: number) => {
    setDraft((prev) => (prev ?? source).filter((_, i) => i !== index));
    setSelectedIndex((current) =>
      current === index ? Math.max(index - 1, 0) : current > index ? current - 1 : current,
    );
  };

  const handleUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    setStatus("");
    setStatusIsError(false);
    try {
      const url = await imageFileToPublicUrl(file, "slides");
      patchSlide(index, { src: url });
      setStatus("Foto slide siap disimpan.");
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
    const ok = await saveHeroSlidesData(
      items.map((slide, index) => ({ ...slide, urutan: index + 1 })),
    );
    setSaving(false);
    setStatusIsError(!ok);
    if (ok) setDraft(null);
    setStatus(ok ? "✓ Foto cover tersimpan" : "✕ Gagal menyimpan foto cover");
  };

  return (
    <div className={`story-slide-editor${embedded ? " is-embedded" : ""}`}>
      <div className="story-slide-heading">
        <div>
          <h4>Galeri Background Hero</h4>
          <p>Pilih foto yang ingin diganti pada cover halaman cerita.</p>
        </div>
      </div>

      <div className="story-slide-grid">
        {items.slice(0, 4).map((slide, index) => (
          <button
            type="button"
            className={`story-slide-thumb${selectedSlideIndex === index ? " is-selected" : ""}`}
            key={slide.id}
            aria-pressed={selectedSlideIndex === index}
            aria-label={`Pilih foto cover ${index + 1}${slide.aktif ? ", aktif" : ", nonaktif"}`}
            onClick={() => setSelectedIndex(index)}
          >
            <img src={slide.src} alt="" />
            <span className="story-slide-thumb-index">{index + 1}</span>
            {!slide.aktif ? (
              <span className="story-slide-thumb-off">Nonaktif</span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="story-slide-footer">
        <div className="story-slide-footer-copy">
          <label className="story-slide-replace-button" htmlFor="hero-slide-replace">
            Ganti Foto
            <input
              id="hero-slide-replace"
              className="story-file-input"
              type="file"
              accept="image/*"
              disabled={uploadingIndex !== null || items.length === 0}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void handleUpload(selectedSlideIndex, file);
              }}
            />
          </label>
          <small>{items.filter((slide) => slide.aktif).length} foto digunakan</small>
        </div>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan..." : "Simpan Foto"}
        </button>
      </div>

      <details className="story-slide-advanced">
        <summary>Pengaturan detail foto</summary>
        <button type="button" className="btn o" onClick={addSlide}>
          + Tambah Foto
        </button>
        <div className="story-slide-advanced-list">
          {items.map((slide, index) => (
            <div className="story-slide-advanced-row" key={slide.id}>
              <span>Foto {index + 1}</span>
              <button
                type="button"
                className="story-slide-select"
                aria-pressed={selectedSlideIndex === index}
                onClick={() => setSelectedIndex(index)}
              >
                {selectedSlideIndex === index ? "Dipilih" : "Pilih"}
              </button>
              <label htmlFor={`slide-alt-${slide.id}`}>Teks Alt</label>
              <input
                id={`slide-alt-${slide.id}`}
                value={slide.alt}
                onChange={(event) =>
                  patchSlide(index, { alt: event.target.value })
                }
              />
              <label className="story-slide-active">
                <input
                  type="checkbox"
                  checked={slide.aktif}
                  onChange={(event) =>
                    patchSlide(index, { aktif: event.target.checked })
                  }
                />
                Aktif
              </label>
              <div className="story-slide-controls">
                <button
                  type="button"
                  className="story-icon-button"
                  aria-label={`Pindahkan foto ${index + 1} ke atas`}
                  onClick={() => moveSlide(index, -1)}
                  disabled={index === 0}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="story-icon-button"
                  aria-label={`Pindahkan foto ${index + 1} ke bawah`}
                  onClick={() => moveSlide(index, 1)}
                  disabled={index === items.length - 1}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="story-icon-button is-danger"
                  aria-label={`Hapus foto ${index + 1}`}
                  onClick={() => removeSlide(index)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </details>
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
