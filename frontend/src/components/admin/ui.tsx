"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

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

export interface AdminSelectOption {
  value: string;
  label: string;
  meta?: string;
}

export function AdminSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Pilih opsi",
  ariaLabel,
  disabled = false,
}: {
  id: string;
  value: string;
  options: readonly AdminSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const optionsList = rootRef.current?.querySelectorAll<HTMLButtonElement>(
      ".ad-select-option",
    );
    const focusedOption =
      rootRef.current?.querySelector<HTMLButtonElement>(
        '.ad-select-option[aria-selected="true"]',
      ) ?? optionsList?.[0];
    focusedOption?.focus();
  }, [open]);

  const selectOption = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      className={`ad-select${open ? " is-open" : ""}`}
      ref={rootRef}
      onBlur={(event) => {
        if (
          open &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (!open) return;
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const items = Array.from(
          rootRef.current?.querySelectorAll<HTMLButtonElement>(
            ".ad-select-option",
          ) ?? [],
        );
        if (items.length === 0) return;
        const currentIndex = items.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const nextIndex =
          event.key === "ArrowDown"
            ? (currentIndex + 1) % items.length
            : currentIndex <= 0
              ? items.length - 1
              : currentIndex - 1;
        items[nextIndex]?.focus();
      }}
    >
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className="ad-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={`ad-select-value${selected ? "" : " is-placeholder"}`}>
          {selected?.label ?? placeholder}
        </span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          className="ad-select-menu"
          id={`${id}-listbox`}
          role="listbox"
          aria-label={ariaLabel ?? placeholder}
        >
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              className="ad-select-option"
              key={option.value}
              onClick={() => selectOption(option.value)}
            >
              <span>{option.label}</span>
              <span className="ad-select-option-trailing">
                {option.meta ? (
                  <span className="ad-select-option-meta">{option.meta}</span>
                ) : null}
                {option.value === value ? (
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
                  </svg>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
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
