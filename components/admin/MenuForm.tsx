"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPage } from "./AdminShell";
import { AdminFilePicker, AdminNotice } from "./ui";
import {
  getMenuImageSrc,
  MENU_IMAGE_KEYS,
  type ImageKey,
  type MenuItem,
} from "@/lib/data";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import {
  prependActivityLog,
  saveMenuItems,
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

function MenuFormFields({
  existing,
  menu,
}: {
  existing?: MenuItem;
  menu: MenuItem[];
}) {
  const router = useRouter();
  const categories = useMenuCategories();
  const [name, setName] = useState(existing?.n ?? "");
  const [category, setCategory] = useState(existing?.c ?? 0);
  const [price, setPrice] = useState(existing ? String(existing.p) : "");
  const [description, setDescription] = useState(existing?.d ?? "");
  const [tags, setTags] = useState(existing?.t ?? "");
  const [fav, setFav] = useState(Boolean(existing?.fav));
  const [on, setOn] = useState(existing ? Boolean(existing.on) : true);
  const [imageKey, setImageKey] = useState<ImageKey>(existing?.i ?? "a");
  const [uploadedImage, setUploadedImage] = useState(existing?.image ?? "");
  const [imageStatus, setImageStatus] = useState("");
  const [imageStatusIsError, setImageStatusIsError] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const handleImageSelect = async (file: File) => {
    setProcessingImage(true);
    setImageStatus("");
    setImageStatusIsError(false);
    try {
      setUploadedImage(await imageFileToPublicUrl(file, "menu"));
      setImageStatus("Gambar siap. Simpan menu untuk menerapkannya.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengolah gambar.";
      setImageStatusIsError(true);
      setImageStatus(`Gagal mengunggah gambar: ${message}`);
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (processingImage || saving) return;
    setFormError("");
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    if (!trimmedName) {
      setFormError("Nama menu wajib diisi.");
      return;
    }
    if (!Number.isSafeInteger(numericPrice) || numericPrice < 0) {
      setFormError("Harga harus berupa bilangan bulat Rp 0 atau lebih.");
      return;
    }
    const featuredCount = menu.filter(
      (item) =>
        Boolean(item.fav && item.on) && item.id !== existing?.id,
    ).length;
    if (fav && on && featuredCount >= 4) {
      setFormError("Maksimal 4 menu dapat dijadikan menu andalan.");
      return;
    }

    const itemData: Omit<MenuItem, "id"> = {
      n: trimmedName,
      d: description.trim(),
      p: numericPrice,
      c: category,
      i: imageKey,
      image: uploadedImage || undefined,
      t: tags.trim(),
      fav: fav ? 1 : 0,
      on: on ? 1 : 0,
    };

    const nextMenu = existing
      ? menu.map((m) => (m.id === existing.id ? { ...m, ...itemData } : m))
      : [...menu, { id: -Date.now(), ...itemData }];

    setSaving(true);
    const saved = await saveMenuItems(nextMenu).finally(() => setSaving(false));
    if (!saved) {
      setFormError("Gagal menyimpan menu. Periksa koneksi lalu coba lagi.");
      return;
    }
    prependActivityLog(
      `${existing ? "Pembaruan" : "Penambahan"} menu "${itemData.n}" — ${rp(itemData.p)}.`,
    );
    router.push("/admin/menu");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="fg">
        <div className="pn">
          <h3>Informasi sajian</h3>
          <label htmlFor="m-name">Nama sajian *</label>
          <input
            id="m-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="menu-form-grid">
            <div>
              <label htmlFor="m-cat">Kategori</label>
              <select
                id="m-cat"
                value={category}
                onChange={(e) => setCategory(Number(e.target.value))}
              >
                {categories.map((c, i) => (
                  <option key={`${c}-${i}`} value={i}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="m-price">Harga (Rp) *</label>
              <input
                id="m-price"
                type="number"
                min={0}
                step={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>
          <label htmlFor="m-desc">Deskripsi</label>
          <textarea
            id="m-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label htmlFor="m-tags">Tag rasa (pisahkan spasi)</label>
          <input
            id="m-tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="#Smokey #ManisPas"
          />
          <label htmlFor="m-fav">
            <input
              id="m-fav"
              type="checkbox"
              checked={fav}
              onChange={(e) => setFav(e.target.checked)}
            />
            Menu andalan di beranda
          </label>
          <label htmlFor="m-on">
            <input
              id="m-on"
              type="checkbox"
              checked={on}
              onChange={(e) => setOn(e.target.checked)}
            />
            Menu aktif
          </label>
        </div>

        <div className="pn">
          <h3>Foto sajian</h3>
          <img
            id="pv"
            className="ad-image-preview"
            src={getMenuImageSrc({ i: imageKey, image: uploadedImage || undefined })}
            alt={name || "Pratinjau foto menu"}
          />
          <AdminFilePicker
            id="m-image"
            label="Foto dari perangkat"
            disabled={processingImage}
            onChange={(file) => void handleImageSelect(file)}
          />
          {imageStatus ? (
            <AdminNotice tone={imageStatusIsError ? "error" : "success"}>
              {imageStatus}
            </AdminNotice>
          ) : null}
          <label htmlFor="m-builtin">Foto bawaan</label>
          <select
            id="m-builtin"
            value={imageKey}
            onChange={(e) => {
              setImageKey(e.target.value as ImageKey);
              setUploadedImage("");
              setImageStatus("");
              setImageStatusIsError(false);
            }}
          >
            {MENU_IMAGE_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="menu-form-actions">
        <Link
          className="btn o"
          href="/admin/menu"
          aria-disabled={saving}
          onClick={(event) => {
            if (saving) event.preventDefault();
          }}
        >
          Batal
        </Link>
        <button
          type="submit"
          className="btn d"
          disabled={processingImage || saving}
        >
          {saving ? "Menyimpan" : "Simpan menu"}
        </button>
      </div>
      {formError ? <AdminNotice tone="error">{formError}</AdminNotice> : null}
    </form>
  );
}

export function MenuForm({ menuId }: { menuId?: number }) {
  const menu = useMenuItems();
  const existing =
    menuId !== undefined
      ? menu.find((item) => item.id === menuId)
      : undefined;

  if (menuId !== undefined && !existing) {
    return (
      <AdminPage
        title="Menu tidak ditemukan"
        description="Data menu yang ingin diedit tidak tersedia."
      >
        <AdminNotice tone="error">
          Menu tidak ditemukan. Kembali ke daftar menu untuk memilih data lain.
        </AdminNotice>
        <div className="menu-form-actions">
          <Link className="btn o" href="/admin/menu">
            Kembali ke menu
          </Link>
        </div>
      </AdminPage>
    );
  }

  return (
    <AdminPage
      title={existing ? "Edit menu" : "Tambah menu"}
      description={
        existing
          ? "Perbarui data sajian yang sudah tersimpan."
          : "Tambahkan sajian baru ke katalog website."
      }
    >
      <MenuFormFields
        key={existing ? `edit-${existing.id}` : "new"}
        existing={existing}
        menu={menu}
      />
    </AdminPage>
  );
}
