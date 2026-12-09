"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

interface ConfirmRequest {
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function AdminConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const requestRef = useRef<ConfirmRequest | null>(null);

  const ask = useCallback<ConfirmFn>((options) => {
    return new Promise<boolean>((resolve) => {
      const next = { options, resolve };
      requestRef.current = next;
      setRequest(next);
    });
  }, []);

  const settle = useCallback((result: boolean) => {
    const current = requestRef.current;
    requestRef.current = null;
    setRequest(null);
    current?.resolve(result);
  }, []);

  useEffect(() => {
    if (!request) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") settle(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [request, settle]);

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {request ? (
        <div
          className="ad-confirm-backdrop"
          onClick={() => settle(false)}
          role="presentation"
        >
          <div
            className="ad-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="ad-confirm-title"
            aria-describedby="ad-confirm-message"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="ad-confirm-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5" />
                <path d="M12 16.5v.5" />
                <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
            </span>
            <div className="ad-confirm-copy">
              <h4 id="ad-confirm-title">
                {request.options.title ?? "Konfirmasi hapus"}
              </h4>
              <p id="ad-confirm-message">{request.options.message}</p>
            </div>
            <div className="ad-confirm-actions">
              <button
                type="button"
                className="ad-confirm-cancel"
                autoFocus
                onClick={() => settle(false)}
              >
                {request.options.cancelLabel ?? "Batal"}
              </button>
              <button
                type="button"
                className="ad-confirm-danger"
                onClick={() => settle(true)}
              >
                {request.options.confirmLabel ?? "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useAdminConfirm(): ConfirmFn {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useAdminConfirm harus dipakai di dalam AdminConfirmProvider.");
  }
  return context;
}
