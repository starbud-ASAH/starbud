"use client";

import { useState } from "react";
import { type PromoBeranda, savePromoBeranda, usePromo } from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import { AdminFilePicker, AdminNotice } from "./ui";

export function PromoEditor() {
  const promo = usePromo();
  const [draft, setDraft] = useState<PromoBeranda | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const value = draft ?? promo;

  const patch = (update: Partial<PromoBeranda>) =>
    setDraft((prev) => ({ ...(prev ?? promo), ...update }));

  const handleUpload = async (file: File) => {
    setUploading(true);
    setStatus("");
    setStatusIsError(false);
    try {
      const url = await imageFileToPublicUrl(file, "promo");
      patch({ bannerUrl: url });
      setStatus("Gambar siap. Simpan promo untuk menerapkannya.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error
          ? `Gagal mengunggah gambar: ${error.message}`
          : "Gagal mengunggah gambar.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus("");
    setStatusIsError(false);
    const ok = await savePromoBeranda(value);
    setSaving(false);
    setStatusIsError(!ok);
    if (ok) setDraft(null);
    setStatus(ok ? "Promo tersimpan." : "Gagal menyimpan promo. Coba lagi.");
  };

  return (
    <section className="pn home-editor-card home-promo-card">
      <header className="home-editor-heading">
        <div>
          <h3>Promo beranda</h3>
          <p>Banner promo yang tampil di halaman depan.</p>
        </div>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploading}
        >
          {saving ? "Menyimpan" : "Simpan promo"}
        </button>
      </header>

      <label htmlFor="promo-aktif">
        <input
          id="promo-aktif"
          type="checkbox"
          checked={value.aktif}
          onChange={(event) => patch({ aktif: event.target.checked })}
        />
        Tampilkan banner promo
      </label>

      <div className="home-promo-fields">
        <div>
          <label htmlFor="promo-badge">Label badge</label>
          <input
            id="promo-badge"
            value={value.badge}
            onChange={(event) => patch({ badge: event.target.value })}
          />
        </div>
        <div>
          <label htmlFor="promo-diskon">Angka diskon</label>
          <input
            id="promo-diskon"
            value={value.diskon}
            onChange={(event) => patch({ diskon: event.target.value })}
          />
        </div>
      </div>

      <label htmlFor="promo-judul">Judul promo</label>
      <input
        id="promo-judul"
        value={value.judul}
        onChange={(event) => patch({ judul: event.target.value })}
      />

      <label htmlFor="promo-deskripsi">Deskripsi promo</label>
      <textarea
        id="promo-deskripsi"
        rows={3}
        value={value.deskripsi}
        onChange={(event) => patch({ deskripsi: event.target.value })}
      />

      <div className="home-promo-fields">
        <div>
          <label htmlFor="promo-kode">Kode promo</label>
          <input
            id="promo-kode"
            value={value.kode}
            onChange={(event) => patch({ kode: event.target.value })}
          />
        </div>
        <div>
          <label htmlFor="promo-catatan">Catatan</label>
          <input
            id="promo-catatan"
            value={value.catatan}
            onChange={(event) => patch({ catatan: event.target.value })}
          />
        </div>
      </div>

      <label>Gambar latar banner</label>
      <img
        src={value.bannerUrl}
        alt="Pratinjau banner promo"
        className="ad-image-preview"
      />
      <AdminFilePicker
        id="promo-banner"
        label="Ganti banner"
        disabled={uploading}
        onChange={(file) => void handleUpload(file)}
      />

      {status ? (
        <AdminNotice tone={statusIsError ? "error" : "success"}>
          {status}
        </AdminNotice>
      ) : null}
    </section>
  );
}
