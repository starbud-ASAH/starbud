"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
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
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const t = topic.trim() || "Kopi kayu bakar malam ini";
    const hook = AI_HOOKS[Math.floor(Math.random() * AI_HOOKS.length)];
    const audience = AI_AUDIENCES[audienceIdx].toLowerCase();
    const format = AI_FORMATS[formatIdx];
    setGenerated({
      h: hook,
      c: `${t}. Temani ${audience} dengan seduhan kayu bakar asli. WiFi 150 Mbps, colokan di setiap sudut meja. Singgah malam ini, buka sampai 01.00 WITA!`,
      t: "#WarkopStarbud #KopiKayuBakar #KopiTubruk #SlowBrewNusantara",
      f: format,
    });
    setCopied(false);
  };

  const handleCopy = () => {
    if (!generated || !navigator.clipboard) return;
    navigator.clipboard.writeText(
      `${generated.h}\n${generated.c}\n${generated.t}`,
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AdminPage title="Generator Narasi & Konten AI">
      <div className="pn">
        <label htmlFor="tp">Topik atau tujuan promosi</label>
        <textarea
          id="tp"
          rows={2}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />

        <label>Target audiens kedai</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {AI_AUDIENCES.map((a, i) => (
            <span
              key={a}
              className="tab"
              style={
                audienceIdx === i
                  ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
                  : { background: "#ede8e2", color: "#1f1b18" }
              }
              onClick={() => setAudienceIdx(i)}
            >
              {a}
            </span>
          ))}
        </div>

        <label>Format &amp; nada pesan</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {AI_FORMATS.map((f, i) => (
            <span
              key={f}
              className="tab"
              style={
                formatIdx === i
                  ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
                  : { background: "#ede8e2", color: "#1f1b18" }
              }
              onClick={() => setFormatIdx(i)}
            >
              {f}
            </span>
          ))}
        </div>

        <button
          type="button"
          className="am"
          style={{ color: "#fff", background: "#1f1b18" }}
          onClick={handleGenerate}
        >
          BUAT IDE KONTEN ✨
        </button>
      </div>

      {generated ? (
        <div className="pn" style={{ marginTop: 16 }}>
          <span className="sm" style={{ fontSize: 9 }}>
            Judul hook · {generated.f}
          </span>
          <h3 style={{ fontSize: 24, fontWeight: 500, margin: "6px 0" }}>
            “{generated.h}”
          </h3>
          <label>Caption siap pakai</label>
          <p style={{ background: "#f0ece6", borderRadius: 10, padding: 12 }}>
            {generated.c}
          </p>
          <label>Hashtag</label>
          <p style={{ background: "#f0ece6", borderRadius: 10, padding: 12 }}>
            {generated.t}
          </p>
          <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn d" onClick={handleCopy}>
              {copied ? "TERSALIN" : "SALIN"}
            </button>
            <button type="button" className="btn o" onClick={handleGenerate}>
              GENERATE ULANG
            </button>
            <button
              type="button"
              className="btn o"
              onClick={() => prependAiArchive(generated)}
            >
              SIMPAN KE ARSIP IDE
            </button>
          </div>
        </div>
      ) : null}

      <div className="pn" style={{ marginTop: 20 }}>
        <span className="sm" style={{ fontSize: 9 }}>
          Daftar ide konten tersimpan (arsip) · {archive.length} disimpan
        </span>
        {archive.map((item, idx) => (
          <p
            key={`${idx}-${item.h}`}
            style={{
              background: "#f6f4f1",
              borderRadius: 8,
              padding: 10,
              marginTop: 8,
              fontSize: 12,
            }}
          >
            <b>{item.f}</b> — {item.h}
            <br />
            {item.c}
          </p>
        ))}
      </div>
    </AdminPage>
  );
}
