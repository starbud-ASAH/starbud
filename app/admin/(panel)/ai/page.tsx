"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminChoiceGroup, AdminNotice } from "@/components/admin/ui";
import { AI_AUDIENCES, AI_FORMATS, AI_HOOKS } from "@/lib/data";
import {
  prependAiArchive,
  useAiArchive,
  type AiArchiveItem,
} from "@/lib/storage";

export default function AdminAiPage() {
  const archive = useAiArchive();
  const [topic, setTopic] = useState(
    "Ajak mahasiswa nugas malam minggu sambil ngopi tubruk arang diskon pisang goreng",
  );
  const [audienceIdx, setAudienceIdx] = useState(0);
  const [formatIdx, setFormatIdx] = useState(1);
  const [generated, setGenerated] = useState<AiArchiveItem | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);

  const handleGenerate = () => {
    const text = topic.trim() || "Kopi kayu bakar malam ini";
    const hook = AI_HOOKS[Math.floor(Math.random() * AI_HOOKS.length)];
    const audience = AI_AUDIENCES[audienceIdx].toLowerCase();
    const format = AI_FORMATS[formatIdx];
    setGenerated({
      h: hook,
      c: `${text}. Temani ${audience} dengan seduhan kayu bakar asli. WiFi 150 Mbps, colokan di setiap sudut meja. Buka sampai 01.00 WITA.`,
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

  const handleArchive = () => {
    if (!generated) return;
    prependAiArchive(generated);
    setStatusIsError(false);
    setStatus("Ide tersimpan di arsip.");
  };

  return (
    <AdminPage
      title="Ide Konten"
      description="Buat naskah promosi singkat untuk kanal kedai."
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
            <button type="button" className="btn d" onClick={handleArchive}>
              Simpan ke arsip
            </button>
          </div>
        </section>
      ) : null}

      <section className="pn ad-stack">
        <h3>Arsip ide</h3>
        <p className="ad-helper">{archive.length} ide tersimpan.</p>
        {archive.length ? (
          archive.map((item, index) => (
            <div className="ad-archive-item" key={`${index}-${item.h}`}>
              <strong>{item.f}</strong>
              {item.h}
              <br />
              {item.c}
            </div>
          ))
        ) : (
          <AdminNotice>Belum ada ide tersimpan.</AdminNotice>
        )}
      </section>

      {status ? (
        <AdminNotice tone={statusIsError ? "error" : "success"}>
          {status}
        </AdminNotice>
      ) : null}
    </AdminPage>
  );
}
