"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import {
  addGalleryImage,
  deleteGalleryItemById,
  updateGalleryItemById,
  useGalleryItems,
  type GalleryRecord,
} from "@/lib/storage";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";

function GalleryCard({ item }: { item: GalleryRecord }) {
  const [title, setTitle] = useState(item.title);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const saveTitle = () => {
    if (title === item.title) return;
    updateGalleryItemById(item.id, { title });
    setStatus("✓ Judul tersimpan");
    window.setTimeout(() => setStatus(""), 1800);
  };

  const replacePhoto = async (file: File) => {
    setBusy(true);
    setStatus("");
    try {
      const src = await imageFileToPublicUrl(file, "galeri");
      updateGalleryItemById(item.id, { src });
      setStatus("✓ Foto diganti");
    } catch (error) {
      setStatus(
        error instanceof Error ? `✕ ${error.message}` : "✕ Gagal mengunggah",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pn" style={{ padding: 0, overflow: "hidden" }}>
      <img
        src={item.src}
        alt={item.title || "Foto galeri"}
        style={{ height: 150, width: "100%", objectFit: "cover" }}
      />
      <div style={{ padding: 12 }}>
        <b className="sm">NO. {String(item.urutan).padStart(2, "0")}</b>
        <input
          style={{ margin: "8px 0" }}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={saveTitle}
          aria-label="Judul foto galeri"
        />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            className={`tg2 ${item.aktif ? "on" : ""}`}
            style={{ cursor: "pointer" }}
            role="switch"
            aria-checked={item.aktif}
            aria-label="Tampilkan foto di website"
            onClick={() =>
              updateGalleryItemById(item.id, { aktif: !item.aktif })
            }
          />
          <span style={{ fontSize: 11 }}>Tampil</span>
          <button
            type="button"
            style={{ marginLeft: "auto", cursor: "pointer", fontSize: 11 }}
            onClick={() => {
              if (window.confirm("Hapus foto ini dari galeri?")) {
                deleteGalleryItemById(item.id);
              }
            }}
          >
            🗑 Hapus
          </button>
        </div>
        <label
          htmlFor={`replace-${item.id}`}
          style={{ fontSize: 11, display: "block", marginTop: 8 }}
        >
          Ganti foto
        </label>
        <input
          id={`replace-${item.id}`}
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void replacePhoto(file);
          }}
        />
        {status ? (
          <p style={{ fontSize: 11, color: "#1f9d6e", marginTop: 6 }}>
            {status}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default function AdminGalPage() {
  const gallery = useGalleryItems();
  const [uploadNote, setUploadNote] = useState("");
  const [uploadIsError, setUploadIsError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setUploadNote("");
    setUploadIsError(false);
    try {
      const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      await addGalleryImage(file, title);
      setUploadNote("✓ Foto berhasil ditambahkan.");
    } catch (error) {
      setUploadIsError(true);
      setUploadNote(
        error instanceof Error ? error.message : "Gagal mengunggah foto.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminPage title="Manajemen Galeri & Suasana Pawon">
      <div
        className="pn"
        style={{
          border: "2px dashed #d6d3d1",
          textAlign: "center",
          padding: 28,
        }}
      >
        <b>Seret foto suasana ke sini atau pilih dari perangkat</b>
        <p style={{ fontSize: 11, color: "#57534e" }}>
          JPG/PNG/HEIC dikonversi ke WebP. Maks 10 MB, diunggah ke Supabase
          Storage.
        </p>
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          style={{ maxWidth: 260, marginTop: 8, marginInline: "auto" }}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void handleUpload(file);
          }}
        />
        {uploadNote ? (
          <p
            role={uploadIsError ? "alert" : "status"}
            style={{
              fontSize: 11,
              color: uploadIsError ? "#b42318" : "#1f9d6e",
              marginTop: 8,
            }}
          >
            {uploadNote}
          </p>
        ) : null}
      </div>

      {gallery.length ? (
        <div className="gc" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
          {gallery.map((item) => (
            <GalleryCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <p style={{ color: "#57534e", marginTop: 16 }}>
          Belum ada foto galeri. Unggah foto pertama di atas.
        </p>
      )}
    </AdminPage>
  );
}
