"use client";

import { useState } from "react";
import { type PromoBeranda, savePromoBeranda, usePromo } from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";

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
      setStatus("Gambar promo siap disimpan.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error ? error.message : "Gagal mengunggah gambar.",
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
    setStatus(ok ? "✓ Promo tersimpan" : "✕ Gagal menyimpan promo");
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
          <h3 style={{ fontWeight: 500 }}>Banner Promo Beranda</h3>
          <p style={{ fontSize: 12, color: "#57534e" }}>
            Tampil sebagai banner promo dan modal detail di halaman beranda.
          </p>
        </div>
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving || uploading}
        >
          {saving ? "Menyimpan..." : "Simpan Promo"}
        </button>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="checkbox"
          style={{ width: "auto" }}
          checked={value.aktif}
          onChange={(e) => patch({ aktif: e.target.checked })}
        />
        Tampilkan banner promo
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label htmlFor="promo-badge">Label Badge</label>
          <input
            id="promo-badge"
            value={value.badge}
            onChange={(e) => patch({ badge: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="promo-diskon">Angka Diskon</label>
          <input
            id="promo-diskon"
            value={value.diskon}
            onChange={(e) => patch({ diskon: e.target.value })}
          />
        </div>
      </div>

      <label htmlFor="promo-judul">Judul Promo</label>
      <input
        id="promo-judul"
        value={value.judul}
        onChange={(e) => patch({ judul: e.target.value })}
      />

      <label htmlFor="promo-deskripsi">Deskripsi Promo</label>
      <textarea
        id="promo-deskripsi"
        rows={3}
        value={value.deskripsi}
        onChange={(e) => patch({ deskripsi: e.target.value })}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label htmlFor="promo-kode">Kode Promo</label>
          <input
            id="promo-kode"
            value={value.kode}
            onChange={(e) => patch({ kode: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="promo-catatan">Catatan Tambahan</label>
          <input
            id="promo-catatan"
            value={value.catatan}
            onChange={(e) => patch({ catatan: e.target.value })}
          />
        </div>
      </div>

      <label htmlFor="promo-banner">Gambar Latar Banner</label>
      <img
        src={value.bannerUrl}
        alt="Pratinjau banner promo"
        style={{
          width: "100%",
          height: 220,
          objectFit: "cover",
          borderRadius: 12,
          border: "1px solid #d6d3d1",
        }}
      />
      <input
        id="promo-banner"
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void handleUpload(file);
        }}
      />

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
