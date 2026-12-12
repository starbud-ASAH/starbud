"use client";

import { useEffect, useState } from "react";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { DEFAULT_SITE_SETTINGS, FAQ_ITEMS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

export default function FaqPage() {
  usePublicScrollAnimations();

  useEffect(() => {
    document.title = "FAQ · Warkop Starbud";
  }, []);

  const { openBot } = usePublicShell();
  const settings = useSiteSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const items = FAQ_ITEMS.map(([question, answer], index) => ({
    id: index + 1,
    question,
    answer,
  }));

  return (
    <section className="faq-page">
      <header className="faq-intro">
        <h1>
          Ada yang Ingin Kamu Tanyakan?
        </h1>
        <p>
          Segala hal yang sering ditanyakan mengenai tradisi sangrai kayu bakar, jam
          berkunjung di selasar malam Citra Niaga, hingga racikan menu kami.
        </p>
      </header>

      <div className="faq-list">
        {items.map(({ id, question, answer }, i) => {
          const isOpen = openIndex === i;
          const answerId = `faq-answer-${id}`;
          return (
            <article
              key={id}
              className={`faq-item${isOpen ? " is-open" : ""}`}
            >
              <button
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpenIndex(isOpen ? null : i)}
              >
                <span className="faq-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="faq-question-text">{question}</span>
                <span className="faq-toggle" aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              <p className="faq-answer" id={answerId} hidden={!isOpen}>
                {answer}
              </p>
            </article>
          );
        })}
      </div>

      <div className="faq-contact">
        <div className="faq-contact-copy">
          <h2>Pertanyaan Anda belum terjawab?</h2>
          <p>
            Ngobrol langsung dengan barista kami via WhatsApp atau gunakan Tanya Kopi
            AI di pojok kanan bawah untuk rekomendasi racikan yang sesuai selera Anda.
          </p>
        </div>
        <div className="faq-contact-actions">
          <a
            className="btn d faq-contact-button"
            href={waHref(phone)}
            target="_blank"
            rel="noreferrer"
          >
            <svg
              viewBox="0 0 24 24"
              width="11"
              height="11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.5 11.5a8.5 8.5 0 0 1-12.2 7.6L3 21l1.9-5.1a8.5 8.5 0 1 1 15.6-4.4Z" />
              <path d="M8.5 10.5c.6 2 2 3.4 4.8 4.4l1.2-1.3 2 .8" />
            </svg>
            WHATSAPP
          </a>
          <button
            type="button"
            className="btn d faq-contact-button"
            onClick={() => openBot(true)}
          >
            <svg
              viewBox="0 0 24 24"
              width="11"
              height="11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5V3m-8 9H2m20 0h-2" />
              <rect x="4" y="7" width="16" height="13" rx="4" />
              <path d="M9 12h.01M15 12h.01M9 16h6" />
            </svg>
            BUKA KOPI AI
          </button>
        </div>
      </div>
    </section>
  );
}
