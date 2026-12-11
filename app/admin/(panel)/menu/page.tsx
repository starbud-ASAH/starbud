"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminConfirm } from "@/components/admin/confirm";
import { useAdminToast } from "@/components/admin/toast";
import {
  getMenuImageSrc,
  getMenuStartingPrice,
  getMenuVariantGroups,
} from "@/lib/data";
import {
  saveMenuItems,
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

type MenuStatusFilter = "active" | "inactive" | "all";

export default function AdminMenuPage() {
  const menu = useMenuItems();
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const categories = useMenuCategories();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(-1);
  const [status, setStatus] = useState<MenuStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(0);
  const [saving, setSaving] = useState(false);
  const activeCount = menu.filter((item) => item.on).length;
  const inactiveCount = menu.length - activeCount;
  const featuredCount = menu.filter((item) => item.fav && item.on).length;

  const normalizedQuery = search.trim().toLowerCase();
  const statusFiltered = menu.filter(
    (item) =>
      status === "all" ||
      (status === "active" ? Boolean(item.on) : !item.on),
  );
  const filtered = statusFiltered.filter(
    (item) =>
      (category < 0 || item.c === category) &&
      (item.n + item.t).toLowerCase().includes(normalizedQuery),
  );
  const pageSize = 6;
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageIndex = Math.min(currentPage, Math.max(pageCount - 1, 0));
  const visibleItems = filtered.slice(
    pageIndex * pageSize,
    pageIndex * pageSize + pageSize,
  );

  const handleToggleStatus = async (item: (typeof menu)[number]) => {
    if (saving) return;
    const next = menu.map((entry) =>
      entry.id === item.id ? { ...entry, on: entry.on ? 0 : 1 } : entry,
    );
    setSaving(true);
    const saved = await saveMenuItems(next);
    setSaving(false);
    if (!saved) {
      toast.error(`Status "${item.n}" gagal disimpan. Periksa koneksi lalu coba lagi.`);
      return;
    }
    toast.success(
      `Status "${item.n}" berhasil diperbarui menjadi ${item.on ? "nonaktif" : "aktif"}.`,
    );
  };

  const handleDelete = async (item: (typeof menu)[number]) => {
    if (saving) return;
    const confirmed = await askConfirm({
      title: "Hapus menu?",
      message: `Menu “${item.n}” akan dihapus permanen dari katalog. Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: "Hapus menu",
    });
    if (!confirmed) return;
    setSaving(true);
    const saved = await saveMenuItems(menu.filter((entry) => entry.id !== item.id));
    setSaving(false);
    if (!saved) {
      toast.error(`Menu "${item.n}" gagal dihapus. Periksa koneksi lalu coba lagi.`);
      return;
    }
    toast.success(`Menu "${item.n}" berhasil dihapus.`);
  };

  const statusOptions: { value: MenuStatusFilter; label: string; count: number }[] = [
    { value: "all", label: "Semua status", count: menu.length },
    { value: "active", label: "Aktif", count: activeCount },
    { value: "inactive", label: "Nonaktif", count: inactiveCount },
  ];

  return (
    <AdminPage
      title="Kelola Menu"
      description="Daftar sajian, harga, status, dan menu andalan."
      action={
        <Link className="btn d menu-add-button" href="/admin/menu/new">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
          Tambah menu
        </Link>
      }
    >
      <div className="menu-stat-grid">
        <article className="menu-stat-card">
          <div className="menu-stat-copy">
            <span>Total Menu Aktif</span>
            <strong>{activeCount}</strong>
            <small>Siap disajikan</small>
          </div>
          <span className="menu-stat-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9h12l-1 10H7L6 9Z" />
              <path d="M8 9a4 4 0 0 1 8 0M12 12v4m-2-2h4" />
            </svg>
          </span>
        </article>
        <article className="menu-stat-card">
          <div className="menu-stat-copy">
            <span>Menu Andalan Beranda</span>
            <strong>{featuredCount}</strong>
            <small>dari kuota 4 slot</small>
          </div>
          <span className="menu-stat-icon is-featured">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
            </svg>
          </span>
        </article>
        <article className="menu-stat-card">
          <div className="menu-stat-copy">
            <span>Total Menu Tersimpan</span>
            <strong>{menu.length}</strong>
            <small>Termasuk menu tidak aktif</small>
          </div>
          <span className="menu-stat-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5h14v14H5zM8 8h8M8 12h8m-8 4h5" />
            </svg>
          </span>
        </article>
      </div>

      <section className="menu-toolbar" aria-label="Filter menu">
        <div className="menu-category-filters">
          <button
            type="button"
            className={category < 0 ? "is-selected" : ""}
            aria-pressed={category < 0}
            onClick={() => {
              setCategory(-1);
              setCurrentPage(0);
            }}
          >
            Semua Menu
          </button>
          {categories.map((name, index) => (
            <button
              type="button"
              key={`${name}-${index}`}
              className={category === index ? "is-selected" : ""}
              aria-pressed={category === index}
              onClick={() => {
                setCategory(index);
                setCurrentPage(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="menu-toolbar-tools">
          <details className="menu-status-filter">
            <summary aria-label="Filter status menu" title="Filter status">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 4h14l-5.5 6.2v4.3l-3 1.5v-5.8L3 4Z" />
              </svg>
            </summary>
            <div className="menu-status-options">
              {statusOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={status === option.value ? "is-selected" : ""}
                  aria-pressed={status === option.value}
                  onClick={() => {
                    setStatus(option.value);
                    setCurrentPage(0);
                  }}
                >
                  {option.label}
                  <span>{option.count}</span>
                </button>
              ))}
            </div>
          </details>
          <label className="menu-search">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              aria-label="Cari nama menu atau tag rasa"
              placeholder="Cari nama menu…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(0);
              }}
            />
          </label>
        </div>
      </section>

      <div className="menu-table-wrap">
        <div className="menu-table-scroll">
          <table className="menu-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Foto</th>
                <th>Nama Menu</th>
                <th>Kategori</th>
                <th>Harga Jual</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item, index) => (
                <tr key={item.id}>
                  <td className="menu-row-number">
                    {pageIndex * pageSize + index + 1}
                  </td>
                  <td>
                    <img
                      className="menu-item-image"
                      src={getMenuImageSrc(item)}
                      alt={item.n}
                      loading="lazy"
                      decoding="async"
                    />
                  </td>
                  <td className="menu-item-name">
                    <strong>{item.n}</strong>
                  </td>
                  <td className="menu-item-category">
                    {categories[item.c] ?? "Tanpa kategori"}
                  </td>
                  <td className="menu-item-price">
                    {getMenuVariantGroups(item).length ? "Mulai " : ""}
                    {rp(getMenuStartingPrice(item))}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`menu-status-toggle${item.on ? " is-active" : ""}`}
                      aria-label={`Set ${item.n} ${item.on ? "nonaktif" : "aktif"}`}
                      aria-pressed={Boolean(item.on)}
                      disabled={saving}
                      onClick={() => void handleToggleStatus(item)}
                    >
                      <span className="menu-toggle-track" aria-hidden="true">
                        <span />
                      </span>
                      <span>{item.on ? "Aktif" : "Tidak Aktif"}</span>
                    </button>
                  </td>
                  <td>
                    <div className="menu-row-actions">
                      <Link
                        className="menu-icon-action"
                        href={`/admin/menu/edit/${item.id}`}
                        aria-label={`Edit ${item.n}`}
                        title="Edit menu"
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="m4 13.8-.8 3 3-.8L16.8 7.4l-2.2-2.2L4 13.8Z" />
                          <path d="m13.5 6.2 2.2 2.2" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        className="menu-icon-action is-danger"
                        disabled={saving}
                        onClick={() => void handleDelete(item)}
                        aria-label={`Hapus ${item.n}`}
                        title="Hapus menu"
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M4 6h12m-10 0 .7 11h6.6L14 6M8 6V3h4v3m-3 3v5m2-5v5" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td className="menu-empty-state" colSpan={7}>
                    Tidak ada menu yang cocok dengan filter ini.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <footer className="menu-table-footer">
          <span>Status aktif mengatur ketersediaan sajian.</span>
          <div className="menu-pagination">
            <span>
              Menampilkan {visibleItems.length} dari {filtered.length} menu
            </span>
            {pageCount > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={pageIndex === 0}
                  onClick={() => setCurrentPage(pageIndex - 1)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => setCurrentPage(pageIndex + 1)}
                >
                  ›
                </button>
              </>
            ) : null}
          </div>
        </footer>
      </div>
    </AdminPage>
  );
}
