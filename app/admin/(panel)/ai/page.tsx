"use client";

import { useEffect, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminChoiceGroup, AdminNotice } from "@/components/admin/ui";
import { AI_AUDIENCES, AI_FORMATS, AI_HOOKS } from "@/lib/data";
import {
  removeAiArchive,
  prependAiArchive,
  useAiArchive,
  type AiArchiveDraft,
} from "@/lib/storage";

export default function AdminAiPage() {
  const archive = useAiArchive();
  const [topic, setTopic] = useState(
    "Ajak mahasiswa nugas malam minggu sambil ngopi tubruk arang diskon pisang goreng",
  );
  const [audienceIdx, setAudienceIdx] = useState(0);
  const [formatIdx, setFormatIdx] = useState(1);
  const [generated, setGenerated] = useState<AiArchiveDraft | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [deletingArchiveId, setDeletingArchiveId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!isArchiveOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsArchiveOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isArchiveOpen]);

  const handleGenerate = () => {
    const text = topic.trim() || "Kopi kayu bakar malam ini";
    const hook = AI_HOOKS[Math.floor(Math.random() * AI_HOOKS.length)];
    const audience = AI_AUDIENCES[audienceIdx].toLowerCase();
    const format = AI_FORMATS[formatIdx];
    setGenerated({
      h: hook,
      c: `${text}. Temani ${audience} dengan seduhan kayu bakar asli. WiFi 150 Mbps, colokan di setiap sudut meja. Buka sampai 17.00 WITA.`,
      t: "#WarkopStarbud #KopiKayuBakar #KopiTubruk #SlowBrewNusantara",
      f: format,
    });
    setStatus("");
  };

  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(
        `${generated.h}\n${generated.c}\n${generated.t}`,
      );
      setStatusIsError(false);
      setStatus("Naskah tersalin.");
    } catch {
      setStatusIsError(true);
      setStatus("Gagal menyalin. Pilih teks lalu salin manual.");
    }
  };

  const handleArchive = async () => {
    if (!generated) return;
    setIsArchiving(true);
    setStatus("");
    try {
      await prependAiArchive(generated);
      setStatusIsError(false);
      setStatus("Ide tersimpan di arsip.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error ? error.message : "Gagal menyimpan ide ke arsip.",
      );
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDeleteArchive = async (item: (typeof archive)[number]) => {
    if (!window.confirm("Hapus ide ini dari arsip?")) return;
    setDeletingArchiveId(item.id);
    setStatus("");
    try {
      await removeAiArchive(item.id);
      setStatusIsError(false);
      setStatus("Ide dihapus dari arsip.");
    } catch (error) {
      setStatusIsError(true);
      setStatus(
        error instanceof Error ? error.message : "Gagal menghapus ide dari arsip.",
      );
    } finally {
      setDeletingArchiveId(null);
    }
  };

  return (
    <AdminPage
      title="Ide Konten"
      description="Buat naskah promosi singkat untuk kanal kedai."
      action={
        <button
          type="button"
          className="ai-archive-trigger"
          onClick={() => setIsArchiveOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isArchiveOpen}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 7.5h7l2 2H21v10H3z" />
            <path d="M3 7.5V5h7l2 2.5" />
          </svg>
          Arsip
          <span>{archive.length}</span>
        </button>
      }
    >
      <div className="pn">
        <label htmlFor="ai-topic">Topik promosi</label>
        <textarea
          id="ai-topic"
          rows={3}
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        />

        <AdminChoiceGroup
          label="Audiens"
          options={AI_AUDIENCES}
          value={audienceIdx}
          onChange={setAudienceIdx}
        />

        <AdminChoiceGroup
          label="Format pesan"
          options={AI_FORMATS}
          value={formatIdx}
          onChange={setFormatIdx}
        />

        <div className="menu-form-actions">
          <button type="button" className="btn d" onClick={handleGenerate}>
            Buat ide
          </button>
        </div>
      </div>

      {generated ? (
        <section className="pn ad-stack">
          <h3>Hasil</h3>
          <span className="ad-file-label">{generated.f}</span>
          <p className="ad-archive-item">{generated.h}</p>
          <label>Caption</label>
          <p className="ad-archive-item">{generated.c}</p>
          <label>Hashtag</label>
          <p className="ad-archive-item">{generated.t}</p>
          <div className="menu-form-actions">
            <button type="button" className="btn o" onClick={() => void handleCopy()}>
              Salin
            </button>
            <button type="button" className="btn o" onClick={handleGenerate}>
              Buat ulang
            </button>
            <button
              type="button"
              className="btn d"
              onClick={() => void handleArchive()}
              disabled={isArchiving}
            >
              {isArchiving ? "Menyimpan..." : "Simpan ke arsip"}
            </button>
          </div>
        </section>
      ) : null}

      {status ? (
        <AdminNotice tone={statusIsError ? "error" : "success"}>
          {status}
        </AdminNotice>
      ) : null}

      {isArchiveOpen ? (
        <div
          className="ai-archive-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsArchiveOpen(false);
            }
          }}
        >
          <section
            className="ai-archive-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-archive-title"
          >
            <header className="ai-archive-header">
              <div>
                <h3 id="ai-archive-title">Arsip ide</h3>
                <p>{archive.length} ide tersimpan.</p>
              </div>
              <button
                type="button"
                className="ai-archive-close"
                aria-label="Tutup arsip"
                onClick={() => setIsArchiveOpen(false)}
              >
                ×
              </button>
            </header>
            {archive.length ? (
              <div className="ai-archive-list">
                {archive.map((item) => (
                  <article className="ai-archive-card" key={item.id}>
                    <div className="ai-archive-card-head">
                      <strong>{item.f}</strong>
                      <button
                        type="button"
                        className="ai-archive-delete"
                        disabled={deletingArchiveId === item.id}
                        onClick={() => void handleDeleteArchive(item)}
                      >
                        {deletingArchiveId === item.id
                          ? "Menghapus..."
                          : "Hapus"}
                      </button>
                    </div>
                    <p className="ai-archive-hook">{item.h}</p>
                    <p>{item.c}</p>
                    <p className="ai-archive-hashtags">{item.t}</p>
                  </article>
                ))}
              </div>
            ) : (
              <AdminNotice>Belum ada ide tersimpan.</AdminNotice>
            )}
          </section>
        </div>
      ) : null}
    </AdminPage>
  );
}
