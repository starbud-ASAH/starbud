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

export function HeroSlidesEditor() {
  const slides = useHeroSlides();
  const [draft, setDraft] = useState<HeroSlideRecord[] | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const source = slides.length ? slides : fallbackSlides();
  const items = draft ?? source;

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
    setStatus(ok ? "✓ Slide hero tersimpan" : "✕ Gagal menyimpan slide");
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
          <h3 style={{ fontWeight: 500 }}>Deck Foto Hero Cerita</h3>
          <p style={{ fontSize: 12, color: "#57534e" }}>
            Foto bertumpuk yang berputar otomatis di bagian atas halaman Cerita.
          </p>
        </div>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan..." : "Simpan Slide"}
        </button>
      </div>

      {items.map((slide, index) => (
        <div
          key={slide.id}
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
            <b>Slide {index + 1}</b>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="btn o"
                onClick={() => moveSlide(index, -1)}
                disabled={index === 0}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => moveSlide(index, 1)}
                disabled={index === items.length - 1}
              >
                ↓
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => removeSlide(index)}
              >
                Hapus
              </button>
            </div>
          </div>

          <img
            src={slide.src}
            alt={slide.alt || `Slide ${index + 1}`}
            style={{
              width: "100%",
              maxHeight: 180,
              objectFit: "cover",
              borderRadius: 12,
              border: "1px solid #d6d3d1",
            }}
          />
          <input
            type="file"
            accept="image/*"
            disabled={uploadingIndex !== null}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void handleUpload(index, file);
            }}
          />

          <label htmlFor={`slide-alt-${index}`}>Teks Alt</label>
          <input
            id={`slide-alt-${index}`}
            value={slide.alt}
            onChange={(e) => patchSlide(index, { alt: e.target.value })}
          />

          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={slide.aktif}
              onChange={(e) => patchSlide(index, { aktif: e.target.checked })}
            />
            Tampilkan slide ini
          </label>
        </div>
      ))}

      <button type="button" className="btn o" onClick={addSlide}>
        + Tambah Slide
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
