"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import {
  type FaqItem,
  saveFaqItems,
  useFaqItems,
} from "@/lib/storage";

export default function AdminFaqPage() {
  const faq = useFaqItems();
  const [draft, setDraft] = useState<FaqItem[] | null>(null);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [saving, setSaving] = useState(false);
  const items = draft ?? faq;

  const patch = (index: number, value: Partial<FaqItem>) => {
    setDraft((prev) =>
      (prev ?? faq).map((item, i) =>
        i === index ? { ...item, ...value } : item,
      ),
    );
  };

  const move = (index: number, direction: -1 | 1) => {
    if (index + direction < 0 || index + direction >= items.length) return;
    setDraft((prev) => {
      const next = [...(prev ?? faq)];
      [next[index], next[index + direction]] = [
        next[index + direction],
        next[index],
      ];
      return next;
    });
  };

  const add = () => {
    setDraft((prev) => [
      ...(prev ?? faq),
      { id: -Date.now(), question: "", answer: "" },
    ]);
  };

  const remove = (index: number) => {
    setDraft((prev) => (prev ?? faq).filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const cleaned = items.filter(
      (item) => item.question.trim() && item.answer.trim(),
    );
    setSaving(true);
    setStatus("");
    setStatusIsError(false);
    const ok = await saveFaqItems(cleaned);
    setSaving(false);
    setStatusIsError(!ok);
    if (ok) setDraft(null);
    setStatus(ok ? "✓ FAQ tersimpan" : "✕ Gagal menyimpan FAQ");
  };

  return (
    <AdminPage
      title="Kelola FAQ"
      action={
        <button
          type="button"
          className="btn d"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Menyimpan..." : "✓ Simpan FAQ"}
        </button>
      }
    >
      <p style={{ color: "#57534e" }}>
        Pertanyaan dan jawaban ini tampil pada halaman FAQ publik.
      </p>

      {items.map((item, index) => (
        <div
          key={item.id}
          className="pn"
          style={{ marginTop: 14, display: "grid", gap: 8 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <b>FAQ {index + 1}</b>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="btn o"
                onClick={() => move(index, -1)}
                disabled={index === 0}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => move(index, 1)}
                disabled={index === items.length - 1}
              >
                ↓
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => remove(index)}
              >
                Hapus
              </button>
            </div>
          </div>

          <label htmlFor={`faq-q-${index}`}>Pertanyaan</label>
          <input
            id={`faq-q-${index}`}
            value={item.question}
            onChange={(e) => patch(index, { question: e.target.value })}
          />

          <label htmlFor={`faq-a-${index}`}>Jawaban</label>
          <textarea
            id={`faq-a-${index}`}
            rows={3}
            value={item.answer}
            onChange={(e) => patch(index, { answer: e.target.value })}
          />
        </div>
      ))}

      <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
        <button type="button" className="btn o" onClick={add}>
          + Tambah FAQ
        </button>
      </div>

      {status ? (
        <p
          aria-live="polite"
          style={{ color: statusIsError ? "#b42318" : "#1f9d6e", marginTop: 10 }}
        >
          {status}
        </p>
      ) : null}
    </AdminPage>
  );
}
