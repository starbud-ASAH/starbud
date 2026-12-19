"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { askChatbot, fetchMenuData } from "@/lib/api/client";
import {
  CHATBOT_FALLBACK_SUGGESTIONS,
  CHATBOT_GREETING,
  CHATBOT_STARTERS,
  getChatbotReply,
} from "@/lib/chatbot";
import { INITIAL_MENU, type MenuItem } from "@/lib/data";

interface ChatMessage {
  id: number;
  text: string;
  isUser: boolean;
  suggestions?: string[];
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

function BotIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5V3" />
      <circle cx="12" cy="2.5" r="1" />
      <rect x="4" y="7" width="16" height="13" rx="4" />
      <path d="M2 12h2m16 0h2M9 12h.01M15 12h.01M9 16h6" />
    </svg>
  );
}

export function PublicShellProvider({ children }: { children: ReactNode }) {
  const [botOpen, setBotOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const msgBoxRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const requestSeqRef = useRef(0);
  const fallbackMenuRef = useRef<MenuItem[] | null>(null);

  const ensureGreeting = useCallback((current: ChatMessage[]) => {
    if (current.length > 0) return current;
    return [
      {
        id: nextIdRef.current++,
        text: CHATBOT_GREETING,
        isUser: false,
        suggestions: [...CHATBOT_STARTERS],
      },
    ];
  }, []);

  const getFallbackMenu = useCallback(async () => {
    if (fallbackMenuRef.current) return fallbackMenuRef.current;
    try {
      fallbackMenuRef.current = (await fetchMenuData()).items;
    } catch (error) {
      console.error("[api] gagal memuat menu untuk fallback chatbot:", error);
      fallbackMenuRef.current = INITIAL_MENU;
    }
    return fallbackMenuRef.current;
  }, []);

  const askBot = useCallback(
    (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || sending) return;

      const requestId = requestSeqRef.current + 1;
      requestSeqRef.current = requestId;

      setBotOpen(true);
      setChatError(null);
      setSending(true);
      setMessages((curr) => [
        ...ensureGreeting(curr),
        { id: nextIdRef.current++, text: trimmed, isUser: true },
      ]);

      void (async () => {
        try {
          const reply = await askChatbot(trimmed);
          if (requestId !== requestSeqRef.current) return;
          setMessages((curr) => [
            ...curr,
            {
              id: nextIdRef.current++,
              text: reply.jawaban,
              isUser: false,
              suggestions: reply.suggestions?.length
                ? reply.suggestions
                : [...CHATBOT_FALLBACK_SUGGESTIONS],
            },
          ]);
        } catch {
          if (requestId !== requestSeqRef.current) return;
          setChatError(
            "Asisten AI sedang tidak terhubung. Jawaban berikut memakai data menu yang tersedia.",
          );
          const menu = await getFallbackMenu();
          if (requestId !== requestSeqRef.current) return;
          setMessages((curr) => [
            ...curr,
            {
              id: nextIdRef.current++,
              text: getChatbotReply(trimmed, menu),
              isUser: false,
              suggestions: [...CHATBOT_FALLBACK_SUGGESTIONS],
            },
          ]);
        } finally {
          if (requestId === requestSeqRef.current) setSending(false);
        }
      })();
    },
    [ensureGreeting, getFallbackMenu, sending],
  );

  const resetChat = useCallback(() => {
    requestSeqRef.current += 1;
    setSending(false);
    setChatError(null);
    setInputValue("");
    setMessages(ensureGreeting([]));
  }, [ensureGreeting]);

  const closeBot = useCallback(() => {
    setBotOpen(false);
    resetChat();
  }, [resetChat]);

  const openBot = useCallback(
    (forceOpen?: boolean) => {
      const next = forceOpen !== undefined ? forceOpen : !botOpen;
      if (!next) {
        closeBot();
        return;
      }
      setBotOpen(true);
      setMessages((curr) => ensureGreeting(curr));
    },
    [botOpen, closeBot, ensureGreeting],
  );

  const openLightbox = useCallback((src: string) => {
    setLightboxSrc(src);
  }, []);

  useEffect(() => {
    if (msgBoxRef.current) {
      msgBoxRef.current.scrollTop = msgBoxRef.current.scrollHeight;
    }
  }, [messages, botOpen]);

  useEffect(() => {
    if (!botOpen) return;
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closeBot();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [botOpen, closeBot]);

  useEffect(() => {
    if (!botOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [botOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!inputValue.trim() || sending) return;
    askBot(inputValue);
    setInputValue("");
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
        {lightboxSrc ? <img id="lbi" src={lightboxSrc} alt="Foto suasana Warkop Starbud" loading="lazy" decoding="async" /> : null}
      </div>

      {/* Widget Tanya Kopi AI */}
      <div
        id="bot-backdrop"
        className={botOpen ? "on" : ""}
        onClick={closeBot}
        aria-hidden="true"
      />

      <aside
        id="bot"
        className={botOpen ? "on" : ""}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bot-title"
        aria-hidden={!botOpen}
      >
        <header className="bot-head">
          <div className="bot-identity">
            <span className="bot-brand" aria-hidden="true">
              <BotIcon size={20} />
            </span>
            <div>
              <strong id="bot-title">Tanya Kopi</strong>
              <span className="bot-status">Asisten Starbud</span>
            </div>
          </div>
          <div className="bot-head-actions">
            <button
              type="button"
              className="bot-refresh"
              onClick={resetChat}
              aria-label="Mulai percakapan baru"
              title="Mulai percakapan baru"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 11a8 8 0 1 0-2.34 6.34" />
                <path d="M20 4v7h-7" />
              </svg>
            </button>
            <button
              type="button"
              className="bot-close"
              onClick={closeBot}
              aria-label="Tutup chatbot"
            >
              ✕
            </button>
          </div>
        </header>

        <div id="bm" ref={msgBoxRef} role="log" aria-live="polite">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`bot-turn${m.isUser ? " is-user" : ""}`}
            >
              {!m.isUser ? (
                <span className="bot-avatar" aria-hidden="true">
                  <BotIcon size={14} />
                </span>
              ) : null}
              <div className="bot-bubble-wrap">
                <p className={m.isUser ? "u" : ""}>{m.text}</p>
                {!m.isUser && m.suggestions?.length ? (
                  <div className="bot-suggestions">
                    {m.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={sending}
                        onClick={() => askBot(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}

          {sending ? (
            <div className="bot-turn bot-turn-typing">
              <span className="bot-avatar" aria-hidden="true">
                <BotIcon size={14} />
              </span>
              <div
                className="bot-typing"
                role="status"
                aria-label="Asisten sedang mengetik"
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}

          {chatError ? (
            <p className="bot-error" role="status">
              {chatError}
            </p>
          ) : null}
        </div>

        <form className="bot-composer" onSubmit={handleSubmit}>
          <input
            id="bi"
            value={inputValue}
            maxLength={300}
            disabled={sending}
            onChange={(e) => setInputValue(e.target.value)}
            aria-label="Tulis pertanyaan untuk Tanya Kopi AI"
            placeholder={
              sending
                ? "Asisten sedang mengetik…"
                : "Tanya menu, harga, jam buka, lokasi…"
            }
          />
          <button
            type="submit"
            className="bot-send"
            disabled={sending || !inputValue.trim()}
            aria-label="Kirim pertanyaan"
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

      </aside>

      <button
        id="fab"
        type="button"
        onClick={() => openBot()}
        aria-label="Tanya Kopi AI"
        title="Tanya Kopi AI"
      >
        <BotIcon size={18} />
        <span>Tanya Kopi AI</span>
      </button>
    </PublicShellContext.Provider>
  );
}
