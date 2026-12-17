"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPage } from "./AdminShell";
import { useAdminToast } from "./toast";
import { AdminFilePicker, AdminNotice } from "./ui";
import {
  getMenuImageSrc,
  getMenuVariantGroups,
  type ImageKey,
  type MenuItem,
  type MenuVariantGroup,
} from "@/lib/data";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import {
  prependActivityLog,
  saveMenuItems,
  useMenuLoadStatus,
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

interface MenuVariantOptionDraft {
  name: string;
  price: string;
}

interface MenuVariantGroupDraft {
  name: string;
  options: MenuVariantOptionDraft[];
}

function MenuFormFields({
  existing,
  menu,
}: {
  existing?: MenuItem;
  menu: MenuItem[];
}) {
  const router = useRouter();
  const toast = useAdminToast();
  const categories = useMenuCategories();
  const [name, setName] = useState(existing?.n ?? "");
  const [category, setCategory] = useState(existing?.c ?? 0);
  const [price, setPrice] = useState(existing ? String(existing.p) : "");
  const [variants, setVariants] = useState<MenuVariantGroupDraft[]>(
    existing
      ? getMenuVariantGroups(existing).map((group) => ({
          name: group.name,
          options: group.options.map((option) => ({
            name: option.name,
            price: String((existing?.p ?? 0) + option.priceAdjustment),
          })),
        }))
      : [],
  );
  const [description, setDescription] = useState(existing?.d ?? "");
  const [tags, setTags] = useState(existing?.t ?? "");
  const [fav, setFav] = useState(Boolean(existing?.fav));
  const [on, setOn] = useState(existing ? Boolean(existing.on) : true);
  const imageKey: ImageKey = existing?.i ?? "a";
  const [uploadedImage, setUploadedImage] = useState(existing?.image ?? "");
  const [processingImage, setProcessingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const variantPriceDefault =
    price.trim() &&
    Number.isSafeInteger(Number(price)) &&
    Number(price) >= 0
      ? price
      : "0";

  const handleImageSelect = async (file: File) => {
    setProcessingImage(true);
    try {
      setUploadedImage(await imageFileToPublicUrl(file, "menu"));
      toast.info("Gambar siap. Simpan menu untuk menerapkannya.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengolah gambar.";
      toast.error(`Gagal mengunggah gambar: ${message}`);
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (processingImage || saving) return;
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    if (!trimmedName) {
      toast.error("Nama menu wajib diisi.");
      return;
    }
    if (
      !Number.isSafeInteger(numericPrice) ||
      numericPrice < 0 ||
      numericPrice > 1_000_000_000
    ) {
      toast.error("Harga harus berupa bilangan bulat Rp 0 sampai Rp 1.000.000.000.");
      return;
    }
    const parsedVariants: MenuVariantGroup[] = [];
    for (const [groupIndex, group] of variants.entries()) {
      const groupName = group.name.trim();
      if (!groupName) {
        toast.error(`Nama grup varian ke-${groupIndex + 1} wajib diisi.`);
        return;
      }
      if (!group.options.length) {
        toast.error(`Grup "${groupName}" harus memiliki minimal satu opsi.`);
        return;
      }
      const parsedOptions: MenuVariantGroup["options"] = [];
      for (const [optionIndex, option] of group.options.entries()) {
        const optionName = option.name.trim();
        const optionPrice = Number(option.price);
        if (!optionName) {
          toast.error(
            `Nama opsi ke-${optionIndex + 1} pada grup "${groupName}" wajib diisi.`,
          );
          return;
        }
        if (
          !Number.isSafeInteger(optionPrice) ||
          optionPrice < 0 ||
          optionPrice > 1_000_000_000
        ) {
          toast.error(
            `Harga opsi "${optionName}" harus berupa bilangan bulat Rp 0 sampai Rp 1.000.000.000.`,
          );
          return;
        }
        parsedOptions.push({
          name: optionName,
          priceAdjustment: optionPrice - numericPrice,
        });
      }
      if (
        new Set(
          parsedOptions.map((option) =>
            option.name.toLocaleLowerCase("id-ID"),
          ),
        ).size !== parsedOptions.length
      ) {
        toast.error(`Nama opsi di grup "${groupName}" harus berbeda.`);
        return;
      }
      parsedVariants.push({ name: groupName, options: parsedOptions });
    }
    if (
      new Set(
        parsedVariants.map((group) => group.name.toLocaleLowerCase("id-ID")),
      ).size !== parsedVariants.length
    ) {
      toast.error("Nama setiap grup varian harus berbeda.");
      return;
    }
    const minimumPrice =
      numericPrice +
      parsedVariants.reduce(
        (sum, group) =>
          sum +
          Math.min(
            ...group.options.map((option) => option.priceAdjustment),
          ),
        0,
      );
    const maximumPrice =
      numericPrice +
      parsedVariants.reduce(
        (sum, group) =>
          sum +
          Math.max(
            ...group.options.map((option) => option.priceAdjustment),
          ),
        0,
      );
    if (minimumPrice < 0 || maximumPrice > 1_000_000_000) {
      toast.error(
        "Harga akhir setelah memilih varian harus Rp 0 sampai Rp 1.000.000.000.",
      );
      return;
    }
    const featuredCount = menu.filter(
      (item) =>
        Boolean(item.fav && item.on) && item.id !== existing?.id,
    ).length;
    if (fav && on && featuredCount >= 4) {
      toast.error("Maksimal 4 menu dapat dijadikan menu andalan.");
      return;
    }

    const itemData: Omit<MenuItem, "id"> = {
      n: trimmedName,
      d: description.trim(),
      p: numericPrice,
      variants: parsedVariants,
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
      toast.error("Menu gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    prependActivityLog(
      `${existing ? "Pembaruan" : "Penambahan"} menu "${itemData.n}" — ${rp(itemData.p)}.`,
    );
    toast.success(
      `Menu "${itemData.n}" berhasil ${existing ? "diperbarui" : "ditambahkan"}.`,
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
              <label htmlFor="m-price">Harga dasar / acuan varian (Rp) *</label>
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
          <div className="menu-variants-editor">
            <div className="menu-variants-heading">
              <div>
                <h4>Opsi varian / ukuran</h4>
                <p>
                  Isi harga jual tiap opsi. Sistem menyimpan selisihnya dari
                  harga dasar secara otomatis.
                </p>
                <p>
                  Jika ada beberapa grup, harga akhir = harga dasar + selisih
                  opsi terpilih. Harga dasar tetap dipakai untuk menu tanpa
                  varian.
                </p>
              </div>
              <button
                type="button"
                className="btn o"
                disabled={variants.length >= 8}
                onClick={() =>
                  setVariants((current) => [
                    ...current,
                    {
                      name: "",
                      options: [{ name: "", price: variantPriceDefault }],
                    },
                  ])
                }
              >
                Tambah grup
              </button>
            </div>
            <div className="menu-variant-groups">
              {variants.map((group, groupIndex) => (
                <section className="menu-variant-group" key={groupIndex}>
                  <div className="menu-variant-group-heading">
                    <div>
                      <label htmlFor={`m-variant-group-${groupIndex}`}>
                        Nama grup
                      </label>
                      <input
                        id={`m-variant-group-${groupIndex}`}
                        required
                        maxLength={60}
                        value={group.name}
                        placeholder="Contoh: Penyajian"
                        onChange={(event) =>
                          setVariants((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === groupIndex
                                ? { ...item, name: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="btn o"
                      aria-label={`Hapus grup ${group.name || groupIndex + 1}`}
                      onClick={() =>
                        setVariants((current) =>
                          current.filter(
                            (_, itemIndex) => itemIndex !== groupIndex,
                          ),
                        )
                      }
                    >
                      Hapus grup
                    </button>
                  </div>
                  <div className="menu-variant-options">
                    {group.options.map((option, optionIndex) => (
                      <div
                        className="menu-variant-option"
                        key={`${groupIndex}-${optionIndex}`}
                      >
                        <div>
                          <label
                            htmlFor={`m-variant-option-${groupIndex}-${optionIndex}`}
                          >
                            Nama opsi
                          </label>
                          <input
                            id={`m-variant-option-${groupIndex}-${optionIndex}`}
                            required
                            maxLength={60}
                            value={option.name}
                            placeholder={
                              group.name.toLocaleLowerCase("id-ID") ===
                              "penyajian"
                                ? "Contoh: Panas"
                                : "Contoh: Kecil"
                            }
                            onChange={(event) =>
                              setVariants((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === groupIndex
                                    ? {
                                        ...item,
                                        options: item.options.map(
                                          (entry, entryIndex) =>
                                            entryIndex === optionIndex
                                              ? {
                                                  ...entry,
                                                  name: event.target.value,
                                                }
                                              : entry,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`m-variant-price-${groupIndex}-${optionIndex}`}
                          >
                            Harga jual opsi (Rp)
                          </label>
                          <input
                            id={`m-variant-price-${groupIndex}-${optionIndex}`}
                            required
                            type="number"
                            min={0}
                            max={1_000_000_000}
                            step={1}
                            value={option.price}
                            onChange={(event) =>
                              setVariants((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === groupIndex
                                    ? {
                                        ...item,
                                        options: item.options.map(
                                          (entry, entryIndex) =>
                                            entryIndex === optionIndex
                                              ? {
                                                  ...entry,
                                                  price: event.target.value,
                                                }
                                              : entry,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </div>
                        <button
                          type="button"
                          className="btn o menu-variant-remove"
                          aria-label={`Hapus opsi ${optionIndex + 1} dari grup ${group.name || groupIndex + 1}`}
                          disabled={group.options.length === 1}
                          onClick={() =>
                            setVariants((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === groupIndex
                                  ? {
                                      ...item,
                                      options: item.options.filter(
                                        (_, entryIndex) =>
                                          entryIndex !== optionIndex,
                                      ),
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          Hapus opsi
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn o menu-variant-add-option"
                    disabled={group.options.length >= 20}
                    onClick={() =>
                      setVariants((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === groupIndex
                            ? {
                                ...item,
                                options: [
                                  ...item.options,
                                  { name: "", price: variantPriceDefault },
                                ],
                              }
                            : item,
                        ),
                      )
                    }
                  >
                    Tambah opsi
                  </button>
                </section>
              ))}
            </div>
            {variants.length >= 8 ? (
              <p className="menu-variants-limit">
                Maksimal 8 grup per menu.
              </p>
            ) : null}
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
            loading="lazy"
            decoding="async"
          />
          <AdminFilePicker
            id="m-image"
            label="Foto dari perangkat"
            disabled={processingImage}
            onChange={(file) => void handleImageSelect(file)}
          />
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
    </form>
  );
}

export function MenuForm({ menuId }: { menuId?: number }) {
  const menu = useMenuItems();
  const menuLoadStatus = useMenuLoadStatus();
  const existing =
    menuId !== undefined
      ? menu.find((item) => item.id === menuId)
      : undefined;

  if (menuLoadStatus === "loading") {
    return (
      <AdminPage
        title="Memuat data menu"
        description="Menyiapkan data terbaru sebelum formulir dibuka."
      >
        <AdminNotice>Memuat data menu dari server…</AdminNotice>
      </AdminPage>
    );
  }

  if (menuLoadStatus === "error") {
    return (
      <AdminPage
        title="Data menu tidak tersedia"
        description="Formulir menu belum dapat dibuka."
      >
        <AdminNotice tone="error">
          Data menu gagal dimuat dari server. Muat ulang halaman untuk mencoba
          lagi.
        </AdminNotice>
        <div className="menu-form-actions">
          <Link className="btn o" href="/admin/menu">
            Kembali ke menu
          </Link>
        </div>
      </AdminPage>
    );
  }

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
