"use client";

import { useState } from "react";
import { AdminPage } from "./AdminShell";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";

export interface SettingsField {
  key: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
}

export function SettingsFormPage({
  title,
  subtitle,
  fields,
}: {
  title: string;
  subtitle: string;
  fields: SettingsField[];
}) {
  const saved = useSiteSettings();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  const getValue = (f: SettingsField) =>
    draft[f.key] ?? saved[f.key] ?? f.defaultValue;

  const handleSave = () => {
    const next = { ...saved };
    for (const f of fields) {
      next[f.key] = getValue(f);
    }
    saveSiteSettings(next);
    setDraft({});
    setStatus("✓ Perubahan tersimpan");
    window.setTimeout(() => setStatus(""), 2200);
  };

  return (
    <AdminPage
      title={title}
      action={
        <button type="button" className="btn d" onClick={handleSave}>
          ✓ Simpan Perubahan
        </button>
      }
    >
      <p style={{ color: "#57534e" }}>{subtitle}</p>
      <div className="pn" style={{ marginTop: 16 }}>
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`field-${f.key}`}>{f.label}</label>
            {f.multiline ? (
              <textarea
                id={`field-${f.key}`}
                rows={3}
                value={getValue(f)}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            ) : (
              <input
                id={`field-${f.key}`}
                value={getValue(f)}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            )}
          </div>
        ))}
      </div>
      {status ? (
        <p id="ts" style={{ color: "#1f9d6e", marginTop: 10 }}>
          {status}
        </p>
      ) : null}
    </AdminPage>
  );
}
