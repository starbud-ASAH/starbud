"use client";

import { useEffect, useState } from "react";
import { HERO_SLIDES } from "@/lib/data";
import {
  type HeroSlideRecord,
  saveHeroSlides,
  useHeroSlides,
} from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import { useAdminConfirm } from "./confirm";
import { useAdminToast } from "./toast";
import { AdminFilePicker } from "./ui";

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
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const [draft, setDraft] = useState<HeroSlideRecord[] | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const source = slides.length ? slides : fallbackSlides();
  const items = draft ?? source;
  const editingSlide =
    editingIndex !== null ? items[editingIndex] : undefined;

  useEffect(() => {
    if (editingIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditingIndex(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editingIndex]);

  const patchSlide = (index: number, patch: Partial<HeroSlideRecord>) => {
    setDraft((prev) =>
      (prev ?? source).map((slide, i) =>
        i === index ? { ...slide, ...patch } : slide,
      ),
    );
  };

  const setSlidePosition = (index: number, position: number) => {
    if (Number.isNaN(position)) return;
    const target = Math.min(Math.max(position, 1), items.length) - 1;
    if (target === index) return;
    setDraft((prev) => {
      const next = [...(prev ?? source)];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setEditingIndex(target);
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
    setEditingIndex(items.length);
  };

  const removeSlide = async (index: number) => {
    const confirmed = await askConfirm({
      title: "Hapus foto cover?",
      message: `Foto ${index + 1} akan dihapus dari urutan cover. Perubahan baru berlaku setelah kamu menekan “Simpan foto”.`,
      confirmLabel: "Hapus foto",
    });
    if (!confirmed) return;
    setDraft((prev) => (prev ?? source).filter((_, i) => i !== index));
    setEditingIndex(null);
    toast.info("Foto dihapus dari daftar. Simpan foto untuk menerapkan perubahan.");
  };

  const handleUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    try {
      const url = await imageFileToPublicUrl(file, "slides");
      patchSlide(index, { src: url });
      toast.info("Gambar siap. Simpan foto untuk menerapkannya.");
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
    const ok = await saveHeroSlides(
      items.map((slide, index) => ({ ...slide, urutan: index + 1 })),
    );
    setSaving(false);
    if (ok) {
      setDraft(null);
      setEditingIndex(null);
      toast.success("Foto cover berhasil disimpan.");
      return;
    }
    toast.error("Foto cover gagal disimpan. Periksa koneksi lalu coba lagi.");
  };

  const activeCount = items.filter((slide) => slide.aktif).length;

  return (
    <div className={`story-slide-editor${embedded ? " is-embedded" : ""}`}>
      {embedded ? (
        <div className="story-slide-toolbar">
          <span className="story-slide-footer-count">
            {items.length} foto · {activeCount} aktif
          </span>
          <button
            type="button"
            className="btn o story-slide-add"
            onClick={addSlide}
          >
            Tambah foto
          </button>
        </div>
      ) : (
        <div className="story-slide-heading">
          <div>
            <h4>Foto cover cerita</h4>
            <p>Foto latar yang tampil di halaman Cerita.</p>
          </div>
          <button
            type="button"
            className="btn o story-slide-add"
            onClick={addSlide}
          >
            Tambah foto
          </button>
        </div>
      )}

      {items.length ? (
        <div className="story-slide-grid">
          {items.map((slide, index) => (
            <div
              className={`story-slide-thumb${slide.aktif ? "" : " is-off"}`}
              key={slide.id}
            >
              <img src={slide.src} alt={slide.alt} loading="lazy" decoding="async" />
              <span className="story-slide-thumb-index">{index + 1}</span>
              {!slide.aktif ? (
                <span className="story-slide-thumb-off">Nonaktif</span>
              ) : null}
              <button
                type="button"
                className="story-slide-edit"
                onClick={() => setEditingIndex(index)}
                aria-label={`Atur foto ${index + 1}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="story-slide-empty">
          Belum ada foto cover. Klik “Tambah foto” untuk memulai.
        </p>
      )}

      <div className="story-slide-footer">
        {embedded ? null : (
          <span className="story-slide-footer-count">
            {activeCount} foto aktif
          </span>
        )}
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploadingIndex !== null}
        >
          {saving ? "Menyimpan" : "Simpan foto"}
        </button>
      </div>

      {editingSlide && editingIndex !== null ? (
        <div
          className="story-slide-modal-backdrop"
          onClick={() => setEditingIndex(null)}
        >
          <div
            className="story-slide-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-slide-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="story-slide-modal-head">
              <div>
                <h4 id="story-slide-modal-title">
                  Atur foto {editingIndex + 1}
                </h4>
                <p>Ganti gambar, tulis deskripsi, atau atur urutan foto.</p>
              </div>
              <button
                type="button"
                className="story-icon-button"
                onClick={() => setEditingIndex(null)}
                aria-label="Tutup pengaturan foto"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <div className="story-slide-modal-main">
              <div className="story-slide-modal-preview">
                <img src={editingSlide.src} alt={editingSlide.alt} loading="lazy" decoding="async" />
              </div>

              <div className="story-slide-modal-body">
                <AdminFilePicker
                  id={`slide-image-${editingSlide.id}`}
                  label="Foto cover"
                  buttonText="Ganti foto"
                  disabled={uploadingIndex !== null}
                  onChange={(file) =>
                    void handleUpload(editingIndex, file)
                  }
                />
                <label
                  className="story-slide-modal-field"
                  htmlFor={`slide-alt-${editingSlide.id}`}
                >
                  <span>Deskripsi foto</span>
                  <input
                    id={`slide-alt-${editingSlide.id}`}
                    value={editingSlide.alt}
                    placeholder="Contoh: Suasana bar kopi kayu bakar"
                    onChange={(event) =>
                      patchSlide(editingIndex, { alt: event.target.value })
                    }
                  />
                  <small className="story-slide-modal-hint">
                    Ditampilkan sebagai keterangan gambar di halaman cerita.
                  </small>
                </label>
                <label className="story-slide-active">
                  <input
                    type="checkbox"
                    checked={editingSlide.aktif}
                    onChange={(event) =>
                      patchSlide(editingIndex, { aktif: event.target.checked })
                    }
                  />
                  Tampilkan foto ini
                </label>
              </div>
            </div>

            <div className="story-slide-modal-tools">
              <label className="story-slide-order">
                <span>Urutan</span>
                <input
                  type="number"
                  min={1}
                  max={items.length}
                  value={editingIndex + 1}
                  onChange={(event) =>
                    setSlidePosition(editingIndex, event.currentTarget.valueAsNumber)
                  }
                  aria-label="Nomor urut foto"
                />
                <span className="story-slide-order-total">dari {items.length}</span>
              </label>
              <button
                type="button"
                className="btn o story-slide-delete"
                onClick={() => void removeSlide(editingIndex)}
              >
                Hapus foto
              </button>
            </div>

            <footer className="story-slide-modal-foot">
              <button
                type="button"
                className="btn d"
                onClick={() => setEditingIndex(null)}
              >
                Selesai
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}
