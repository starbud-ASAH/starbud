"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPage } from "./AdminShell";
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
      setImageStatus("✓ Foto siap disimpan bersama menu.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengolah gambar.";
      setImageStatusIsError(true);
      setImageStatus(`✕ ${message}`);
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
      setFormError("Gagal menyimpan menu ke database. Periksa koneksi lalu coba lagi.");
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
          <h3 style={{ fontWeight: 500 }}>Informasi Inti Sajian</h3>
          <label htmlFor="m-name">Nama Sajian Menu *</label>
          <input
            id="m-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            <div>
              <label htmlFor="m-cat">Kategori Buku Menu</label>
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
              <label htmlFor="m-price">Harga Jual (Rp) *</label>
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
          <label htmlFor="m-desc">Deskripsi &amp; Catatan Rasa</label>
          <textarea
            id="m-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label htmlFor="m-tags">Tag Rasa (pisahkan spasi)</label>
          <input
            id="m-tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="#Smokey #ManisPas"
          />
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={fav}
              onChange={(e) => setFav(e.target.checked)}
            />
            Jadikan Menu Andalan (tampil di Beranda)
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={on}
              onChange={(e) => setOn(e.target.checked)}
            />
            Menu aktif / siap disajikan
          </label>
        </div>

        <div className="pn">
          <h3 style={{ fontWeight: 500 }}>Foto Sajian Menu</h3>
          <img
            id="pv"
            src={getMenuImageSrc({ i: imageKey, image: uploadedImage || undefined })}
            alt={name || "Preview foto menu"}
            style={{
              borderRadius: 12,
              margin: "14px 0",
              width: "100%",
              maxHeight: 240,
              objectFit: "cover",
            }}
          />
          <label htmlFor="m-image">Upload foto dari perangkat</label>
          <input
            id="m-image"
            type="file"
            accept="image/*"
            disabled={processingImage}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void handleImageSelect(file);
            }}
          />
          <p style={{ fontSize: 11, color: "#57534e", marginTop: 6 }}>
            JPG, PNG, atau WebP. Maksimal 10 MB; foto dikompresi lalu diunggah
            ke Supabase Storage.
          </p>
          {imageStatus ? (
            <p
              role={imageStatusIsError ? "alert" : "status"}
              style={{
                color: imageStatusIsError ? "#b42318" : "#1f9d6e",
                fontSize: 11,
              }}
            >
              {imageStatus}
            </p>
          ) : null}
          <select
            value={imageKey}
            aria-label="Pilih foto bawaan"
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
          <p style={{ fontSize: 11, color: "#57534e", marginTop: 10 }}>
            Preview kartu: <b>{name || "Menu baru"}</b>
          </p>
        </div>
      </div>
      <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
        <Link
          className="btn o"
          href="/admin/menu"
          aria-disabled={saving}
          onClick={(event) => {
            if (saving) event.preventDefault();
          }}
        >
          BATAL
        </Link>
        <button
          type="submit"
          className="btn d"
          disabled={processingImage || saving}
        >
          {saving ? "MENYIMPAN…" : "SIMPAN PERUBAHAN"}
        </button>
      </div>
      {formError ? (
        <p role="alert" style={{ color: "#b42318", marginTop: 10 }}>
          {formError}
        </p>
      ) : null}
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
      <AdminPage title="Menu tidak ditemukan">
        <p role="alert" style={{ color: "#b42318" }}>
          Menu yang ingin diedit tidak tersedia.
        </p>
        <Link className="btn o" href="/admin/menu">
          KEMBALI KE DAFTAR MENU
        </Link>
      </AdminPage>
    );
  }

  return (
    <AdminPage title={existing ? "Edit Menu Sajian" : "Tambah Menu Baru"}>
      <MenuFormFields
        key={existing ? `edit-${existing.id}` : "new"}
        existing={existing}
        menu={menu}
      />
    </AdminPage>
  );
}
