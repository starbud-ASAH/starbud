"use client";

import { useRef, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminConfirm } from "@/components/admin/confirm";
import { useAdminToast } from "@/components/admin/toast";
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
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const [busy, setBusy] = useState(false);

  const replacePhoto = async (file: File) => {
    setBusy(true);
    try {
      const src = await imageFileToPublicUrl(file, "galeri");
      const saved = await updateGalleryItemById(item.id, { src });
      if (!saved) {
        throw new Error("Perubahan foto gagal disimpan ke database.");
      }
      toast.success("Foto berhasil diganti.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? `Gagal mengganti foto: ${error.message}`
          : "Gagal mengganti foto.",
      );
    } finally {
      setBusy(false);
    }
  };

  const togglePhoto = async () => {
    if (busy) return;
    setBusy(true);
    const saved = await updateGalleryItemById(item.id, { aktif: !item.aktif });
    setBusy(false);
    if (!saved) {
      toast.error("Status foto gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    toast.success(
      item.aktif
        ? "Foto disembunyikan dari galeri."
        : "Foto ditampilkan di galeri.",
    );
  };

  const deletePhoto = async () => {
    if (busy) return;
    const confirmed = await askConfirm({
      title: "Hapus foto galeri?",
      message: `Foto “${item.title || `#${item.urutan}`}” akan dihapus permanen dari galeri.`,
      confirmLabel: "Hapus foto",
    });
    if (!confirmed) return;
    setBusy(true);
    const deleted = await deleteGalleryItemById(item.id);
    setBusy(false);
    if (!deleted) {
      toast.error("Foto gagal dihapus. Periksa koneksi lalu coba lagi.");
      return;
    }
    toast.success("Foto berhasil dihapus dari galeri.");
  };

  return (
    <article className="pn gal-card">
      <img src={item.src} alt={item.title || "Foto galeri"} loading="lazy" decoding="async" />
      <div className="gal-card-body">
        <span className="gal-card-meta">Foto {String(item.urutan).padStart(2, "0")}</span>
        <div className="gal-card-actions">
          <button
            type="button"
            className="btn o"
            role="switch"
            aria-checked={item.aktif}
            disabled={busy}
            onClick={() => void togglePhoto()}
          >
            {item.aktif ? "Tampil" : "Sembunyi"}
          </button>
          <button
            type="button"
            className="btn o"
            disabled={busy}
            onClick={() => void deletePhoto()}
          >
            {busy ? "Memproses..." : "Hapus"}
          </button>
        </div>
        <AdminFilePicker
          id={`gal-replace-${item.id}`}
          label="Ganti foto"
          disabled={busy}
          onChange={(file) => void replacePhoto(file)}
        />
      </div>
    </article>
  );
}

export default function AdminGalPage() {
  const gallery = useGalleryItems();
  const toast = useAdminToast();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      const added = await addGalleryImage(file, title);
      if (!added) {
        throw new Error("Data foto gagal disimpan ke database.");
      }
      toast.success("Foto berhasil ditambahkan.");
    } catch (error) {
      toast.error(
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
      action={
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="story-file-input"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleUpload(file);
            }}
          />
          <button
            type="button"
            className="btn d"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Mengunggah..." : "Tambah foto"}
          </button>
        </>
      }
    >
      {gallery.length ? (
        <div className="gc gal-grid">
          {gallery.map((item) => (
            <GalleryCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <AdminNotice>Belum ada foto. Klik &ldquo;Tambah foto&rdquo; untuk mengunggah.</AdminNotice>
      )}
    </AdminPage>
  );
}
