"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CHATBOT_GREETING, getChatbotReply } from "@/lib/chatbot";
import { useMenuItems } from "@/lib/storage";

interface ChatMessage {
  id: number;
  text: string;
  isUser: boolean;
}

interface PublicShellContextValue {
  openBot: (forceOpen?: boolean) => void;
  askBot: (question: string) => void;
  openLightbox: (src: string) => void;
}

const PublicShellContext = createContext<PublicShellContextValue | null>(null);

export function usePublicShell(): PublicShellContextValue {
  const ctx = useContext(PublicShellContext);
  if (!ctx) {
    throw new Error("usePublicShell must be used inside PublicShellProvider");
  }
  return ctx;
}

export function PublicShellProvider({ children }: { children: ReactNode }) {
  const menu = useMenuItems();
  const [botOpen, setBotOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const msgBoxRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  const ensureGreeting = useCallback((current: ChatMessage[]) => {
    if (current.length > 0) return current;
    return [{ id: nextIdRef.current++, text: CHATBOT_GREETING, isUser: false }];
  }, []);

  const openBot = useCallback(
    (forceOpen?: boolean) => {
      setBotOpen((prev) => {
        const next = forceOpen !== undefined ? forceOpen : !prev;
        if (next) {
          setMessages((curr) => ensureGreeting(curr));
        }
        return next;
      });
    },
    [ensureGreeting],
  );

  const askBot = useCallback(
    (question: string) => {
      const trimmed = question.trim();
      if (!trimmed) return;

      setBotOpen(true);
      setMessages((curr) => [
        ...ensureGreeting(curr),
        { id: nextIdRef.current++, text: trimmed, isUser: true },
      ]);

      window.setTimeout(() => {
        const reply = getChatbotReply(trimmed, menu);
        setMessages((curr) => [
          ...curr,
          { id: nextIdRef.current++, text: reply, isUser: false },
        ]);
      }, 350);
    },
    [ensureGreeting, menu],
  );

  const openLightbox = useCallback((src: string) => {
    setLightboxSrc(src);
  }, []);

  useEffect(() => {
    if (msgBoxRef.current) {
      msgBoxRef.current.scrollTop = msgBoxRef.current.scrollHeight;
    }
  }, [messages, botOpen]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      askBot(inputValue);
      setInputValue("");
    }
  };

  return (
    <PublicShellContext.Provider value={{ openBot, askBot, openLightbox }}>
      {children}

      {/* Lightbox Galeri */}
      <div
        id="lb"
        className={`lb ${lightboxSrc ? "on" : ""}`}
        onClick={() => setLightboxSrc(null)}
        role="dialog"
        aria-modal="true"
        aria-label="Pratinjau foto galeri"
      >
        {lightboxSrc ? <img id="lbi" src={lightboxSrc} alt="Foto suasana Warkop Starbud" /> : null}
      </div>

      {/* Widget Tanya Kopi AI */}
      <div id="bot" className={botOpen ? "on" : ""}>
        <div
          className="sm"
          style={{
            padding: 14,
            borderBottom: "1px solid #2a2522",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5V3" />
            <circle cx="12" cy="2.5" r="1" />
            <rect x="4" y="7" width="16" height="13" rx="4" />
            <path d="M2 12h2m16 0h2M9 12h.01M15 12h.01M9 16h6" />
          </svg>
          <span>Tanya Kopi AI</span>
          <button
            type="button"
            onClick={() => setBotOpen(false)}
            aria-label="Tutup chatbot"
            style={{ fontSize: 14, opacity: 0.7 }}
          >
            ✕
          </button>
        </div>
        <div id="bm" ref={msgBoxRef}>
          {messages.map((m) => (
            <p key={m.id} className={m.isUser ? "u" : ""}>
              {m.text}
            </p>
          ))}
        </div>
        <input
          id="bi"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tanya seduhan, jam buka, lokasi…"
        />
      </div>

      <button
        id="fab"
        type="button"
        onClick={() => openBot()}
        aria-label="Tanya Kopi AI"
        title="Tanya Kopi AI"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 5V3" />
          <circle cx="12" cy="2.5" r="1" />
          <rect x="4" y="7" width="16" height="13" rx="4" />
          <path d="M2 12h2m16 0h2M9 12h.01M15 12h.01M9 16h6" />
        </svg>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: "none" }}
        >
          <path d="M12 2a9 9 0 0 0-9 9v3.5A2.5 2.5 0 0 0 5.5 17H7a1.5 1.5 0 0 0 1.5-1.5v-4A1.5 1.5 0 0 0 7 10H5.07A7.002 7.002 0 0 1 18.93 10H17a1.5 1.5 0 0 0-1.5 1.5v4A1.5 1.5 0 0 0 17 17h1.18a5.5 5.5 0 0 1-4.12 2.86A2 2 0 0 0 12.5 19h-1a1.5 1.5 0 0 0 0 3h1a2 2 0 0 0 1.85-1.24A7.5 7.5 0 0 0 21 14.5V11a9 9 0 0 0-9-9Z" />
        </svg>
        <span>Tanya Kopi AI</span>
      </button>
    </PublicShellContext.Provider>
  );
}
