"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPage } from "./AdminShell";
import {
  CATEGORIES,
  IMAGES,
  MENU_IMAGE_KEYS,
  type ImageKey,
  type MenuItem,
} from "@/lib/data";
import {
  prependActivityLog,
  saveMenuItems,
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
  const [name, setName] = useState(existing?.n ?? "");
  const [category, setCategory] = useState(existing?.c ?? 0);
  const [price, setPrice] = useState(existing ? String(existing.p) : "");
  const [description, setDescription] = useState(existing?.d ?? "");
  const [tags, setTags] = useState(existing?.t ?? "");
  const [fav, setFav] = useState(Boolean(existing?.fav));
  const [on, setOn] = useState(existing ? Boolean(existing.on) : true);
  const [imageKey, setImageKey] = useState<ImageKey>(existing?.i ?? "a");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price) || 0;
    const itemData: Omit<MenuItem, "id"> = {
      n: name.trim(),
      d: description.trim(),
      p: numericPrice,
      c: category,
      i: imageKey,
      t: tags.trim(),
      fav: fav ? 1 : 0,
      on: on ? 1 : 0,
    };

    const nextMenu = existing
      ? menu.map((m) => (m.id === existing.id ? { ...m, ...itemData } : m))
      : [...menu, { id: Date.now(), ...itemData }];

    saveMenuItems(nextMenu);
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
                {CATEGORIES.map((c, i) => (
                  <option key={c} value={i}>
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
            src={IMAGES[imageKey]}
            alt={name || "Preview foto menu"}
            style={{ borderRadius: 12, margin: "14px 0", width: "100%" }}
          />
          <select
            value={imageKey}
            onChange={(e) => setImageKey(e.target.value as ImageKey)}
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
        <Link className="btn o" href="/admin/menu">
          BATAL
        </Link>
        <button type="submit" className="btn d">
          SIMPAN PERUBAHAN
        </button>
      </div>
    </form>
  );
}

export function MenuForm({ menuId }: { menuId?: number }) {
  const menu = useMenuItems();
  const existing = menuId ? menu.find((x) => x.id === menuId) : undefined;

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
