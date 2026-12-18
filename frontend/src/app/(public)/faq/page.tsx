"use client";

import { useEffect, useRef, useState } from "react";
import { PageHero } from "@/components/public/PageHero";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { DEFAULT_SITE_SETTINGS, FAQ_ITEMS } from "@/lib/data";
import { PUBLIC_PAGE_META } from "@/lib/public-page-meta";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

export default function FaqPage() {
  usePublicScrollAnimations();

  const { openBot } = usePublicShell();
  const settings = useSiteSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const listRef = useRef<HTMLDivElement>(null);
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;
  const items = FAQ_ITEMS.map(([question, answer], index) => ({
    id: index + 1,
    question,
    answer,
  }));

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;

    const faqItems = Array.from(
      container.querySelectorAll<HTMLElement>(".faq-item"),
    );
    if (!faqItems.length) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      for (const item of faqItems) {
        item.dataset.faqState = "visible";
        item.dataset.faqSeen = "true";
      }
      return;
    }

    const seen = new Set<HTMLElement>();

    // Initialize initial viewport state before observing
    const viewportHeight = window.innerHeight || 900;
    for (const item of faqItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.96 && rect.bottom > 0) {
        item.dataset.faqState = "visible";
        seen.add(item);
        item.dataset.faqSeen = "true";
      } else if (rect.bottom <= 0) {
        item.dataset.faqState = "above";
      } else {
        item.dataset.faqState = "below";
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.dataset.faqState = "visible";
            if (!seen.has(el)) {
              seen.add(el);
              window.setTimeout(() => {
                el.dataset.faqSeen = "true";
              }, 700);
            }
          } else {
            const rootTop = entry.rootBounds?.top ?? 0;
            el.dataset.faqState =
              entry.boundingClientRect.top < rootTop ? "above" : "below";
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    for (const item of faqItems) {
      observer.observe(item);
    }

    return () => {
      observer.disconnect();
      for (const item of faqItems) {
        item.dataset.faqState = "visible";
      }
    };
  }, []);

  return (
    <div className="faq-shell">
      <PageHero
        title={PUBLIC_PAGE_META.faq.heroTitle}
        description={PUBLIC_PAGE_META.faq.description}
      />

      <section className="faq-page">
        <div className="faq-list" ref={listRef}>
          {items.map(({ id, question, answer }, i) => {
            const isOpen = openIndex === i;
            const answerId = `faq-answer-${id}`;
            return (
              <article
                key={id}
                className={`faq-item${isOpen ? " is-open" : ""}`}
                data-faq-state="visible"
                style={{ "--faq-delay": `${i * 50}ms` } as React.CSSProperties}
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
                <div
                  className="faq-answer-wrap"
                  id={answerId}
                  aria-hidden={!isOpen}
                  inert={!isOpen || undefined}
                >
                  <div className="faq-answer-inner">
                    <p className="faq-answer">{answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="faq-contact">
          <div className="faq-contact-copy">
            <h2>Pertanyaan Anda belum terjawab?</h2>
            <p>
              Ngobrol langsung dengan barista kami via WhatsApp atau gunakan
              Tanya Kopi AI di pojok kanan bawah untuk rekomendasi racikan yang
              sesuai selera Anda.
            </p>
          </div>
          <div className="faq-contact-actions">
            <a
              className="btn d faq-contact-button reflect-button"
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
              className="btn d faq-contact-button reflect-button"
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
    </div>
  );
}
