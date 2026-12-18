"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

let nextToastId = 0;

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone) => {
      const trimmed = message.trim();
      if (!trimmed) return;
      const id = ++nextToastId;
      setItems((current) => [
        ...current.slice(-2),
        { id, message: trimmed, tone },
      ]);
      const timer = setTimeout(() => dismiss(id), 4200);
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push(message, "success"),
      error: (message) => push(message, "error"),
      info: (message) => push(message, "info"),
    }),
    [push],
  );

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="ad-toasts" aria-live="polite" aria-atomic="false">
        {items.map((item) => (
          <div
            className={`ad-toast ad-toast-${item.tone}`}
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
          >
            <span className="ad-toast-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                {item.tone === "success" ? (
                  <path d="m5 12.5 4.5 4.5L19 7" />
                ) : item.tone === "error" ? (
                  <>
                    <path d="M12 8v5" />
                    <path d="M12 16.5v.5" />
                    <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                  </>
                ) : (
                  <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5m0-8h.01" />
                  </>
                )}
              </svg>
            </span>
            <div className="ad-toast-copy">
              <strong className="ad-toast-title">
                {item.tone === "error"
                  ? "Tidak berhasil"
                  : item.tone === "success"
                    ? "Berhasil"
                    : "Informasi"}
              </strong>
              <p className="ad-toast-message">{item.message}</p>
            </div>
            <button
              type="button"
              className="ad-toast-close"
              aria-label="Tutup notifikasi"
              onClick={() => dismiss(item.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useAdminToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useAdminToast harus dipakai di dalam AdminToastProvider.");
  }
  return context;
}
