"use client";

import type { ReactNode } from "react";

export function AdminNotice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "success" | "error";
}) {
  return (
    <p
      className={`ad-notice${tone === "info" ? "" : ` ad-notice-${tone}`}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}

export function AdminFilePicker({
  id,
  label,
  buttonText = "Pilih gambar",
  hint = "JPG, PNG, atau WebP · maksimal 10 MB",
  accept = "image/*",
  disabled = false,
  onChange,
}: {
  id: string;
  label: string;
  buttonText?: string;
  hint?: string;
  accept?: string;
  disabled?: boolean;
  onChange: (file: File) => void;
}) {
  return (
    <div className="ad-file">
      <span className="ad-file-label">{label}</span>
      <label className="ad-file-button" htmlFor={id}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <rect x="3" y="4" width="14" height="12" rx="2" />
          <circle cx="7.5" cy="8" r="1.2" />
          <path d="m5 14 3.4-3.5 2.4 2.2 1.8-1.6L15 13" />
        </svg>
        {buttonText}
        <input
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) onChange(file);
          }}
        />
      </label>
      <span className="ad-file-hint">{hint}</span>
    </div>
  );
}

export function AdminChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: number;
  onChange: (index: number) => void;
}) {
  return (
    <div>
      <span className="ad-file-label">{label}</span>
      <div className="ad-choice-row">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            className="ad-choice"
            aria-pressed={value === index}
            onClick={() => onChange(index)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
