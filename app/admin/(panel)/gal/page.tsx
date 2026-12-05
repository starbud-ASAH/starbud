"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminFilePicker, AdminNotice } from "@/components/admin/ui";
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
  const [statusIsError, setStatusIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveTitle = () => {
    if (title === item.title) return;
    updateGalleryItemById(item.id, { title });
    setStatus("Judul tersimpan.");
    setStatusIsError(false);
    window.setTimeout(() => setStatus(""), 2000);
  };

  const replacePhoto = async (file: File) => {
    setBusy(true);
    setStatus("");
    setStatusIsError(false);
    try {
      const src = await imageFileToPublicUrl(file, "galeri");
      updateGalleryItemById(item.id, { src });
      setStatus("Foto diganti.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error
          ? `Gagal mengunggah gambar: ${error.message}`
          : "Gagal mengunggah gambar.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="pn gal-card">
      <img src={item.src} alt={item.title || "Foto galeri"} />
      <div className="gal-card-body">
        <span className="gal-card-meta">
          Foto {String(item.urutan).padStart(2, "0")}
        </span>
        <label htmlFor={`gal-title-${item.id}`}>Judul foto</label>
        <input
          id={`gal-title-${item.id}`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={saveTitle}
        />
        <div className="gal-card-actions">
          <button
            type="button"
            className="btn o"
            role="switch"
            aria-checked={item.aktif}
            onClick={() => updateGalleryItemById(item.id, { aktif: !item.aktif })}
          >
            {item.aktif ? "Tampil" : "Sembunyi"}
          </button>
          <button
            type="button"
            className="btn o"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Hapus foto "${item.title || item.urutan}"?`)) {
                deleteGalleryItemById(item.id);
              }
            }}
          >
            Hapus
          </button>
        </div>
        <AdminFilePicker
          id={`gal-replace-${item.id}`}
          label="Ganti foto"
          disabled={busy}
          onChange={(file) => void replacePhoto(file)}
        />
        {status ? (
          <AdminNotice tone={statusIsError ? "error" : "success"}>
            {status}
          </AdminNotice>
        ) : null}
      </div>
    </article>
  );
}

export default function AdminGalPage() {
  const gallery = useGalleryItems();
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setStatus("");
    setStatusIsError(false);
    try {
      const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      await addGalleryImage(file, title);
      setStatus("Foto ditambahkan.");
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

  return (
    <AdminPage
      title="Kelola Galeri"
      description="Foto suasana kedai yang tampil di website."
    >
      <section className="pn">
        <h3>Tambah foto</h3>
        <p className="ad-helper">
          Pilih gambar dari perangkat. Foto dikompresi lalu disimpan di Supabase
          Storage.
        </p>
        <AdminFilePicker
          id="gal-upload"
          label="Foto baru"
          disabled={uploading}
          onChange={(file) => void handleUpload(file)}
        />
        {status ? (
          <AdminNotice tone={statusIsError ? "error" : "success"}>
            {status}
          </AdminNotice>
        ) : null}
      </section>

      {gallery.length ? (
        <div className="gc gal-grid">
          {gallery.map((item) => (
            <GalleryCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <AdminNotice>Belum ada foto. Unggah foto pertama di atas.</AdminNotice>
      )}
    </AdminPage>
  );
}
