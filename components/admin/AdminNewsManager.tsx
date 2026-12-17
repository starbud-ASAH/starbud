"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminConfirm } from "@/components/admin/confirm";
import { AdminFilePicker, AdminNotice } from "@/components/admin/ui";
import { useAdminToast } from "@/components/admin/toast";
import { formatNewsDate } from "@/components/public/NewsCard";
import {
  createAdminNews,
  deleteAdminNews,
  fetchAdminNewsItems,
  updateAdminNews,
} from "@/lib/api/client";
import { imageFileToPublicUrl } from "@/lib/supabaseStorage";
import type { NewsArticle, NewsInput, NewsStatus } from "@/lib/types/news";

type NewsStatusFilter = "all" | NewsStatus;

const NEWS_CATEGORIES = ["Promo", "Cerita"];
const NEWS_PAGE_SIZE = 10;

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Silakan coba lagi.";
}

const AdminNewsRow = memo(function AdminNewsRow({
  article,
  index,
  disabled,
  onEdit,
  onDelete,
}: {
  article: NewsArticle;
  index: number;
  disabled: boolean;
  onEdit: (article: NewsArticle) => void;
  onDelete: (article: NewsArticle) => void;
}) {
  return (
    <tr>
      <td className="menu-row-number">{index + 1}</td>
      <td>
        <Image
          className="news-thumbnail"
          src={article.imageUrl}
          alt=""
          width={64}
          height={48}
          sizes="64px"
          loading="lazy"
        />
      </td>
      <td className="news-table-title">
        <strong>{article.title}</strong>
        <small>/berita/{article.slug}</small>
      </td>
      <td className="menu-item-category">{article.category}</td>
      <td className="news-table-date">
        {article.publishedAt
          ? formatNewsDate(article.publishedAt)
          : "Belum diterbitkan"}
      </td>
      <td>
        <span className={`news-status-badge is-${article.status}`}>
          {article.status === "published" ? "Published" : "Draft"}
        </span>
      </td>
      <td>
        <div className="menu-row-actions">
          <button
            type="button"
            className="menu-icon-action"
            aria-label={`Edit ${article.title}`}
            title="Edit berita"
            disabled={disabled}
            onClick={() => onEdit(article)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m4 13.8-.8 3 3-.8L16.8 7.4l-2.2-2.2L4 13.8Z" />
              <path d="m13.5 6.2 2.2 2.2" />
            </svg>
          </button>
          <button
            type="button"
            className="menu-icon-action is-danger"
            aria-label={`Hapus ${article.title}`}
            title="Hapus berita"
            disabled={disabled}
            onClick={() => onDelete(article)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 6h12m-10 0 .7 11h6.6L14 6M8 6V3h4v3m-3 3v5m2-5v5" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
});

function NewsEditorModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: NewsArticle | null;
  onClose: () => void;
  onSaved: (article: NewsArticle) => void;
}) {
  const toast = useAdminToast();
  const [title, setTitle] = useState(existing?.title ?? "");
  const [slug, setSlug] = useState(existing?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(false);
  const [category, setCategory] = useState(existing?.category ?? "");
  const [summary, setSummary] = useState(existing?.summary ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl ?? "");
  const [status, setStatus] = useState<NewsStatus>(existing?.status ?? "draft");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleImageSelect = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran gambar berita maksimal 5 MB.");
      return;
    }

    setUploading(true);
    try {
      setImageUrl(await imageFileToPublicUrl(file, "news"));
      toast.info("Gambar sudah diunggah.");
    } catch (error) {
      toast.error(`Gagal mengunggah gambar: ${getErrorMessage(error)}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || uploading) return;

    const input: NewsInput = {
      title: title.trim(),
      slug: slugify(slug),
      category: category.trim(),
      summary: summary.trim(),
      body: body.trim(),
      imageUrl,
      status,
    };
    if (!input.title || !input.slug || !input.category || !input.summary || !input.body || !input.imageUrl) {
      toast.error("Lengkapi semua kolom wajib dan unggah gambar utama.");
      return;
    }

    setSaving(true);
    try {
      const saved = existing
        ? await updateAdminNews(existing.id, input)
        : await createAdminNews(input);
      toast.success(`Berita berhasil ${existing ? "diperbarui" : "ditambahkan"}.`);
      onSaved(saved);
    } catch (error) {
      toast.error(`Berita gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="news-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving && !uploading) {
          onClose();
        }
      }}
    >
      <section
        className="news-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-modal-title"
      >
        <header className="news-modal-heading">
          <div>
            <h3 id="news-modal-title">
              {existing ? "Edit berita" : "Tambah berita"}
            </h3>
            <p>Lengkapi informasi berita Starbud untuk pengunjung.</p>
          </div>
          <button
            type="button"
            className="menu-icon-action"
            aria-label="Tutup form berita"
            disabled={saving || uploading}
            onClick={onClose}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </header>

        <form className="news-form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="news-form-fields">
            <label>
              Judul berita *
              <input
                required
                maxLength={200}
                value={title}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitle(value);
                  if (!slugEdited) setSlug(slugify(value));
                }}
              />
            </label>

            <label>
              Slug URL *
              <input
                required
                maxLength={200}
                value={slug}
                onChange={(event) => {
                  setSlug(slugify(event.target.value));
                  setSlugEdited(true);
                }}
              />
              <small>Alamat berita: /berita/{slug || "judul-berita"}</small>
            </label>

            <label>
              Kategori *
              <select
                required
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {existing?.category &&
                !NEWS_CATEGORIES.includes(existing.category) ? (
                  <option value={existing.category}>{existing.category}</option>
                ) : null}
                {NEWS_CATEGORIES.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status publikasi *
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as NewsStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>

            <label className="news-form-wide">
              Ringkasan *
              <textarea
                required
                maxLength={500}
                rows={3}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
              />
              <small>{summary.length}/500 karakter</small>
            </label>

            <label className="news-form-wide">
              Isi berita *
              <textarea
                required
                maxLength={50000}
                rows={9}
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
              <small>Maksimal 50.000 karakter.</small>
            </label>

            <div className="news-form-wide news-image-picker">
              <span className="ad-file-label">Gambar utama *</span>
              {imageUrl ? (
                <Image
                  className="news-form-image"
                  src={imageUrl}
                  alt="Pratinjau gambar berita"
                  width={720}
                  height={405}
                />
              ) : (
                <div className="news-form-image-empty">Belum ada gambar dipilih</div>
              )}
              <AdminFilePicker
                id="news-main-image"
                label="Pilih gambar berita"
                hint="JPG, PNG, atau WebP · maksimal 5 MB"
                disabled={uploading || saving}
                onChange={(file) => void handleImageSelect(file)}
              />
            </div>
          </div>

          <footer className="news-form-actions">
            <button
              type="button"
              className="btn o"
              disabled={saving || uploading}
              onClick={onClose}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn d"
              disabled={saving || uploading}
            >
              {uploading ? "Mengunggah gambar…" : saving ? "Menyimpan…" : "Simpan berita"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export function AdminNewsManager({
  initialItems,
  initialError = "",
}: {
  initialItems: NewsArticle[];
  initialError?: string;
}) {
  const toast = useAdminToast();
  const askConfirm = useAdminConfirm();
  const [items, setItems] = useState<NewsArticle[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(initialError);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<NewsStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setItems(await fetchAdminNewsItems());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialItems.length === 0) {
      void loadItems();
    }
  }, [initialItems.length, loadItems]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !normalizedQuery ||
        `${item.title} ${item.category} ${item.slug}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [items, query, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / NEWS_PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageStart = currentPage * NEWS_PAGE_SIZE;
  const pageItems = filteredItems.slice(pageStart, pageStart + NEWS_PAGE_SIZE);

  const openCreateModal = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const closeModal = useCallback(() => setModalOpen(false), []);

  const handleEdit = useCallback((article: NewsArticle) => {
    setEditing(article);
    setModalOpen(true);
  }, []);

  const handleSaved = (article: NewsArticle) => {
    setItems((current) =>
      [article, ...current.filter((item) => item.id !== article.id)].sort(
        (a, b) => b.updatedAt.localeCompare(a.updatedAt),
      ),
    );
    setModalOpen(false);
  };

  const handleDelete = useCallback(
    async (article: NewsArticle) => {
      if (deletingId !== null) return;
      const confirmed = await askConfirm({
        title: "Hapus berita?",
        message: `Berita “${article.title}” akan dihapus permanen.`,
        confirmLabel: "Hapus berita",
      });
      if (!confirmed) return;

      setDeletingId(article.id);
      try {
        await deleteAdminNews(article.id);
        setItems((current) => current.filter((item) => item.id !== article.id));
        toast.success(`Berita “${article.title}” berhasil dihapus.`);
      } catch (error) {
        toast.error(`Berita gagal dihapus: ${getErrorMessage(error)}`);
      } finally {
        setDeletingId(null);
      }
    },
    [askConfirm, deletingId, toast],
  );

  return (
    <AdminPage
      title="Kelola Berita"
      description="Tulis, atur, dan publikasikan berita Starbud."
      action={
        <button type="button" className="btn d" onClick={openCreateModal}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
          Tambah berita
        </button>
      }
    >
      <div className="menu-toolbar">
        <label className="menu-toolbar-select">
          <span className="visually-hidden">Filter status berita</span>
          <select
            aria-label="Filter status berita"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as NewsStatusFilter);
              setPage(1);
            }}
          >
            <option value="all">Semua berita</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <div className="menu-toolbar-tools">
          <label className="menu-search">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              aria-label="Cari berita"
              placeholder="Cari berita…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
      </div>

      {loadError ? (
        <AdminNotice tone="error">
          Gagal memuat berita: {loadError}{" "}
          <button type="button" className="news-retry-button" onClick={() => void loadItems()}>
            Coba lagi
          </button>
        </AdminNotice>
      ) : null}

      <div className="menu-table-wrap">
        <div className="menu-table-scroll">
          <table className="menu-table news-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Gambar</th>
                <th>Judul berita</th>
                <th>Kategori</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((article, index) => (
                <AdminNewsRow
                  key={article.id}
                  article={article}
                  index={pageStart + index}
                  disabled={deletingId !== null}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
              {!loading && filteredItems.length === 0 ? (
                <tr>
                  <td className="menu-empty-state" colSpan={7}>
                    {loadError
                      ? "Daftar berita tidak dapat dimuat."
                      : items.length
                      ? "Tidak ada berita yang cocok dengan pencarian atau filter."
                      : "Belum ada berita. Klik “Tambah berita” untuk membuatnya."}
                  </td>
                </tr>
              ) : null}
              {loading ? (
                <tr>
                  <td className="menu-empty-state" colSpan={7}>
                    Memuat berita…
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <footer className="menu-table-footer">
          <div className="menu-pagination">
            <span>
              Menampilkan{" "}
              {filteredItems.length
                ? `${pageStart + 1}–${Math.min(
                    pageStart + NEWS_PAGE_SIZE,
                    filteredItems.length,
                  )}`
                : "0"}{" "}
              dari {filteredItems.length} berita
            </span>
            {pageCount > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={currentPage === 0}
                  onClick={() => setPage(currentPage - 1)}
                >
                  ‹
                </button>
                <span>
                  {currentPage + 1}/{pageCount}
                </span>
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={currentPage >= pageCount - 1}
                  onClick={() => setPage(currentPage + 1)}
                >
                  ›
                </button>
              </>
            ) : null}
          </div>
        </footer>
      </div>

      {modalOpen ? (
        <NewsEditorModal
          existing={editing}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      ) : null}
    </AdminPage>
  );
}
