"use client";

import Link from "next/link";
import { useRef, useEffect, useState, useCallback } from "react";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { useCeritaScrollAnimations } from "@/components/public/useCeritaScrollAnimations";
import {
  DEFAULT_SITE_SETTINGS,
  HERO_SLIDES,
  IMAGES,
  STORY_STEPS,
} from "@/lib/data";
import { useHeroSlides, useSiteSettings, useStorySteps } from "@/lib/storage";

const HERO_DECK_SLOTS = [
  { offset: 0, className: "front" },
  { offset: -1, className: "left-near" },
  { offset: -2, className: "left-far" },
  { offset: 1, className: "right-near" },
  { offset: 2, className: "right-far" },
] as const;

export default function CeritaPage() {
  usePublicScrollAnimations();

  useEffect(() => {
    document.title = "Cerita · Warkop Starbud";
  }, []);

  const settings = useSiteSettings();
  const savedSlides = useHeroSlides();
  const savedSteps = useStorySteps();
  const s2 = settings.s2 ?? DEFAULT_SITE_SETTINGS.s2;
  const s3 = settings.s3 ?? DEFAULT_SITE_SETTINGS.s3;
  const storyParagraphs = s3
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim());
  const s5 = settings.s5 ?? DEFAULT_SITE_SETTINGS.s5;
  const s6 = settings.s6 ?? DEFAULT_SITE_SETTINGS.s6;
  const s7 = settings.s7 ?? DEFAULT_SITE_SETTINGS.s7;

  const [activeDeckIndex, setActiveDeckIndex] = useState(0);
  const [isStoryAutoScrollPlaying, setIsStoryAutoScrollPlaying] = useState(false);
  const [isStoryPanelHovered, setIsStoryPanelHovered] = useState(false);
  const storyScrollRef = useRef<HTMLDivElement>(null);
  const storyCreditsEndRef = useRef<HTMLDivElement>(null);

  const activeSlides = savedSlides.filter((slide) => slide.aktif);
  const heroDeck = activeSlides.length
    ? activeSlides
    : HERO_SLIDES.map((slide, index) => ({
        id: index + 1,
        src: slide.src,
        alt: slide.alt,
        urutan: index + 1,
        aktif: true,
      }));

  const steps = savedSteps.length
    ? savedSteps
    : STORY_STEPS.map((step, index) => ({
        id: index + 1,
        title: step.title,
        subtitle: step.subtitle,
        description: step.description,
        footer: step.footer,
        mediaUrl: IMAGES[step.image],
        urutan: index + 1,
      }));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveDeckIndex((index) => (index + 1) % heroDeck.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [heroDeck.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animationFrame = window.requestAnimationFrame(() => {
      setIsStoryAutoScrollPlaying(true);
    });
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  useEffect(() => {
    const panel = storyScrollRef.current;
    if (!isStoryAutoScrollPlaying || isStoryPanelHovered || !panel) return;

    let animationFrame = 0;
    let previousTime: number | undefined;
    const maxScroll = panel.scrollHeight - panel.clientHeight;
    if (maxScroll <= 1) {
      animationFrame = window.requestAnimationFrame(() => {
        setIsStoryAutoScrollPlaying(false);
      });
      return () => window.cancelAnimationFrame(animationFrame);
    }

    const scrollStory = (time: number) => {
      const elapsed = previousTime === undefined ? 0 : Math.min(time - previousTime, 50);
      previousTime = time;
      const currentMaxScroll = panel.scrollHeight - panel.clientHeight;
      const nextScrollTop = Math.min(
        currentMaxScroll,
        panel.scrollTop + elapsed * 0.03,
      );
      const storyEnd = panel.scrollHeight - (storyCreditsEndRef.current?.offsetHeight ?? 0);

      panel.scrollTop = nextScrollTop >= storyEnd ? 0 : nextScrollTop;

      animationFrame = window.requestAnimationFrame(scrollStory);
    };

    animationFrame = window.requestAnimationFrame(scrollStory);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [isStoryAutoScrollPlaying, isStoryPanelHovered, s2, s3]);

  // Refs for dynamic continuous dashed connecting curve
  const containerRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closingCircleRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [svgData, setSvgData] = useState<{
    d: string;
    width: number;
    height: number;
  }>({ d: "", width: 0, height: 0 });
  const [visibleRows, setVisibleRows] = useState<Record<number, boolean>>({});

  useCeritaScrollAnimations(svgData.d);

  const updateConnectingLine = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const cRect = container.getBoundingClientRect();
    const width = Math.round(cRect.width);
    const height = Math.round(cRect.height);
    if (width <= 0 || height <= 0) return;

    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < steps.length; i++) {
      const el = circleRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      pts.push({
        x: r.left + r.width / 2 - cRect.left,
        y: r.top + r.height / 2 - cRect.top,
      });
    }

    const closingCircle = closingCircleRef.current;
    if (closingCircle) {
      const r = closingCircle.getBoundingClientRect();
      pts.push({
        x: r.left + r.width / 2 - cRect.left,
        y: r.top + r.height / 2 - cRect.top,
      });
    }

    if (pts.length < 2) return;

    // Build ONE continuous smooth Catmull-Rom -> Cubic Bezier path through all circle centers
    const first = pts[0];
    const second = pts[1];
    const last = pts[pts.length - 1];
    const prevLast = pts[pts.length - 2];

    // Virtual endpoints preserve natural entrance/exit slope matching the zig-zag flow
    const pStart = {
      x: first.x - Math.abs(second.x - first.x) * 0.28,
      y: first.y - 170,
    };
    const pEnd = {
      x: last.x - Math.abs(last.x - prevLast.x) * 0.28,
      y: last.y + 170,
    };
    const spline = [pStart, ...pts, pEnd];
    const tension = 0.22;

    let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
    for (let i = 1; i < spline.length - 2; i++) {
      const pPrev = spline[i - 1];
      const pCurr = spline[i];
      const pNext = spline[i + 1];
      const pAfter = spline[i + 2];

      const cp1x = pCurr.x + (pNext.x - pPrev.x) * tension;
      const cp1y = pCurr.y + (pNext.y - pPrev.y) * tension;
      const cp2x = pNext.x - (pAfter.x - pCurr.x) * tension;
      const cp2y = pNext.y - (pAfter.y - pCurr.y) * tension;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${pNext.x.toFixed(1)} ${pNext.y.toFixed(1)}`;
    }

    setSvgData({ d, width, height });
  }, [steps.length]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(updateConnectingLine);
    const timer = window.setTimeout(updateConnectingLine, 300);
    window.addEventListener("resize", updateConnectingLine);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      observer = new ResizeObserver(() => {
        updateConnectingLine();
      });
      observer.observe(containerRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateConnectingLine);
      observer?.disconnect();
    };
  }, [updateConnectingLine, steps]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      const fallbackTimer = window.setTimeout(() => {
        const allVisible: Record<number, boolean> = {};
        steps.forEach((_, idx) => {
          allVisible[idx] = true;
        });
        setVisibleRows(allVisible);
      }, 0);
      return () => window.clearTimeout(fallbackTimer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute("data-step-idx");
            if (idxAttr !== null) {
              const idx = Number(idxAttr);
              setVisibleRows((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" },
    );

    rowRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [steps]);

  // Step indent styles to match the staggered organic flow in Screenshot 2
  const getStepClass = (index: number) => {
    switch (index) {
      case 0:
        return "cer-step-row step-left";
      case 1:
        return "cer-step-row step-right step-right-indented-1";
      case 2:
        return "cer-step-row step-left step-left-indented-1";
      case 3:
        return "cer-step-row step-right";
      case 4:
        return "cer-step-row step-left step-left-indented-2";
      default:
        return index % 2 === 0
          ? "cer-step-row step-left"
          : "cer-step-row step-right";
    }
  };

  return (
    <>
      {/* ══════════════════════════════════════════
          1. HERO SECTION (SEJARAH KOPI + Stacked Photo Deck)
      ══════════════════════════════════════════ */}
      <section className="cer-hero-section">
        <div className="cer-hero-container">
          {/* Kolom Kiri: Judul & Kartu Narasi */}
          <div className="cer-hero-content">
            <h1 className="cer-hero-heading">Sejarah kopi</h1>
            <div className="cer-hero-story-card">
              <div
                ref={storyScrollRef}
                className="cer-story-scroll"
                role="region"
                tabIndex={0}
                onMouseEnter={() => setIsStoryPanelHovered(true)}
                onMouseLeave={() => setIsStoryPanelHovered(false)}
                onWheel={() => setIsStoryAutoScrollPlaying(false)}
                onTouchStart={() => setIsStoryAutoScrollPlaying(false)}
                onPointerDown={() => setIsStoryAutoScrollPlaying(false)}
                onKeyDown={(event) => {
                  if (
                    ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(
                      event.key,
                    )
                  ) {
                    setIsStoryAutoScrollPlaying(false);
                  }
                }}
              >
                <div
                  className="cer-story-credits-spacer cer-story-credits-start"
                  aria-hidden="true"
                />
                {storyParagraphs.map((paragraph, index) => (
                  <p className="cer-hero-card-desc" key={index}>
                    {paragraph}
                  </p>
                ))}
                {s2 ? (
                  <p className="cer-hero-quote">{s2}</p>
                ) : null}
                <div
                  ref={storyCreditsEndRef}
                  className="cer-story-credits-spacer cer-story-credits-end"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: 5 Kartu Foto Bertumpuk */}
          <div className="cer-hero-deck" role="region" aria-label="Galeri proses sejarah kopi Starbud">
            {HERO_DECK_SLOTS.map(({ offset, className }) => {
              const imgIdx =
                (activeDeckIndex + offset + heroDeck.length) % heroDeck.length;
              const item = heroDeck[imgIdx];
              return (
                <button
                  key={className}
                  type="button"
                  className={`cer-deck-card ${className}`}
                  onClick={() => setActiveDeckIndex(imgIdx)}
                  aria-label={`Tampilkan foto: ${item.alt}`}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          2. PROSES PENGOLAHAN KOPI (Alternating Timeline)
      ══════════════════════════════════════════ */}
      <div className="cer-story-flow" ref={containerRef}>
        {/* Continuous dashed connector runs through the timeline and into the closing circle. */}
        <svg
          className="cer-connector-svg"
          viewBox={
            svgData.width > 0 && svgData.height > 0
              ? `0 0 ${svgData.width} ${svgData.height}`
              : undefined
          }
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {svgData.d ? (
            <path
              className="cer-connector-path"
              d={svgData.d}
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ) : null}
        </svg>

        <section className="cer-timeline-sec">
          <div className="cer-timeline-head">
            <div className="cer-timeline-eyebrow">
              Alur perjalanan rasa
            </div>
            <h2 className="cer-timeline-title">
              Proses Pengolahan Kopi
            </h2>
            <p className="cer-timeline-subtitle">
              {steps.length} tahap yang dilalui setiap biji kopi sebelum diseduh menjadi
              sajian hangat di meja kedai.
            </p>
          </div>

          <div className="cer-timeline-wrap">
            {/* Tahapan kopi */}
            {steps.map((step, i) => {
              return (
                <div
                  key={step.id}
                  data-step-idx={i}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className={`${getStepClass(i)} ${visibleRows[i] ? "is-visible" : ""}`}
                >
                  <div
                    className="cer-circle-col"
                    ref={(el) => {
                      circleRefs.current[i] = el;
                    }}
                  >
                    <div className="cer-circle-anim">
                      <span className="cer-badge" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="cer-circle-frame reflect-image">
                        <img
                          src={step.mediaUrl}
                          alt={step.title}
                          className="cer-circle-img"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="cer-card">
                    <div className="cer-card-tag">
                      {step.subtitle}
                    </div>
                    <h3 className="cer-card-title">{step.title}</h3>
                    <p className="cer-card-desc">{step.description}</p>
                    {step.footer ? (
                      <p className="cer-card-footer">{step.footer}</p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ══════════════════════════════════════════
            3. SECTION PENUTUP CERITA (Centered Dark)
        ══════════════════════════════════════════ */}
        <section className="cer-cta-sec">
          <div className="cer-cta-container">
            <div className="cer-cta-avatar reflect-image" ref={closingCircleRef}>
              <img
                src={s7}
                alt="Foto penutup cerita Starbud"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h2 className="cer-cta-title">
              {s5}
            </h2>
            <p className="cer-cta-desc">
              {s6}
            </p>
            <div className="cer-cta-btns">
              <Link
                className="menu-btn menu-btn-primary reflect-button"
                href="/menu"
              >
                Jelajahi menu
              </Link>
              <Link
                className="menu-btn menu-btn-secondary reflect-button"
                href="/galeri"
              >
                Galeri suasana
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
