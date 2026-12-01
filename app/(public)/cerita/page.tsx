"use client";

import Link from "next/link";
import { useRef, useEffect, useState, useCallback } from "react";
import { DEFAULT_SITE_SETTINGS, IMAGES, STORY_STEPS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";

export default function CeritaPage() {
  const settings = useSiteSettings();
  const s1 = settings.s1 ?? DEFAULT_SITE_SETTINGS.s1;
  const s2 = settings.s2 ?? DEFAULT_SITE_SETTINGS.s2;
  const s3 = settings.s3 ?? DEFAULT_SITE_SETTINGS.s3;
  const s4 = settings.s4 ?? DEFAULT_SITE_SETTINGS.s4;
  const s5 = settings.s5 ?? DEFAULT_SITE_SETTINGS.s5;
  const s6 = settings.s6 ?? DEFAULT_SITE_SETTINGS.s6;

  const customTitles = s4.split("|").map((x) => x.trim());

  // Refs for dynamic dotted connecting curve
  const containerRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [svgPath, setSvgPath] = useState<string>("");

  const updateConnectingLine = useCallback(() => {
    if (!containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const pts: { x: number; y: number; r: number }[] = [];

    circleRefs.current.forEach((el) => {
      if (el) {
        const r = el.getBoundingClientRect();
        pts.push({
          x: r.left + r.width / 2 - cRect.left,
          y: r.top + r.height / 2 - cRect.top,
          r: r.width / 2,
        });
      }
    });

    if (pts.length < 5) return;

    // Segment 1: from circle 0 (bottom-right) curving down-right to circle 1 (top-left)
    const p0 = pts[0];
    const p1 = pts[1];
    const p2 = pts[2];
    const p3 = pts[3];
    const p4 = pts[4];

    // Build the cubic bezier curve matching reference screenshot
    let d = `M ${p0.x + p0.r * 0.4} ${p0.y + p0.r * 0.9}`;

    // Curve 0 -> 1
    const midY01 = (p0.y + p1.y) / 2;
    d += ` C ${p0.x + 120} ${midY01 + 30}, ${p1.x - 140} ${midY01 - 30}, ${p1.x - p1.r * 0.5} ${p1.y - p1.r * 0.8}`;

    // Curve 1 -> 2
    d += ` M ${p1.x - p1.r * 0.4} ${p1.y + p1.r * 0.9}`;
    const midY12 = (p1.y + p2.y) / 2;
    d += ` C ${p1.x - 140} ${midY12 + 30}, ${p2.x + 120} ${midY12 - 30}, ${p2.x + p2.r * 0.5} ${p2.y - p2.r * 0.8}`;

    // Curve 2 -> 3
    d += ` M ${p2.x + p2.r * 0.4} ${p2.y + p2.r * 0.9}`;
    const midY23 = (p2.y + p3.y) / 2;
    d += ` C ${p2.x + 120} ${midY23 + 30}, ${p3.x - 140} ${midY23 - 30}, ${p3.x - p3.r * 0.5} ${p3.y - p3.r * 0.8}`;

    // Curve 3 -> 4
    d += ` M ${p3.x - p3.r * 0.4} ${p3.y + p3.r * 0.9}`;
    const midY34 = (p3.y + p4.y) / 2;
    d += ` C ${p3.x - 140} ${midY34 + 30}, ${p4.x + 120} ${midY34 - 30}, ${p4.x + p4.r * 0.5} ${p4.y - p4.r * 0.8}`;

    // Trailing curve from circle 4
    d += ` M ${p4.x + p4.r * 0.4} ${p4.y + p4.r * 0.8}`;
    d += ` C ${p4.x + 80} ${p4.y + p4.r + 35}, ${p4.x + 160} ${p4.y + p4.r + 55}, ${p4.x + 240} ${p4.y + p4.r + 65}`;

    setSvgPath(d);
  }, []);

  useEffect(() => {
    updateConnectingLine();
    window.addEventListener("resize", updateConnectingLine);
    const timer = setTimeout(updateConnectingLine, 300);
    return () => {
      window.removeEventListener("resize", updateConnectingLine);
      clearTimeout(timer);
    };
  }, [updateConnectingLine]);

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
        return "cer-step-row step-left";
    }
  };

  return (
    <>
      {/* ══════════════════════════════════════════
          1. HERO SECTION (2 Columns on Pure Dark)
      ══════════════════════════════════════════ */}
      <section className="cer-hero-section">
        <div className="cer-hero-container">
          {/* Kolom Kiri: Foto Sangrai Kopi Kayu Bakar */}
          <div className="cer-hero-media">
            <div className="cer-hero-img-wrap">
              <img
                src={IMAGES.cer}
                alt="Proses sangrai kopi tradisional Starbud menggunakan kayu bakar"
                className="cer-hero-img"
              />
              <div className="cer-hero-img-caption">
                <span>Selasar Citra Niaga, Samarinda</span>
                <span>Est. 1989</span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Teks & Kutipan */}
          <div className="cer-hero-content">
            <div className="cer-hero-eyebrow">
              CERITA DI BALIK SELASAR
            </div>
            <h1 className="cer-hero-title">
              {s1}
            </h1>
            <p className="cer-hero-desc">
              {s3}
            </p>
            <div className="cer-hero-quote-card">
              <div className="cer-hero-quote-label">
                FALSAFAH SELASAR
              </div>
              <p className="cer-hero-quote-text">
                &ldquo;{s2}&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          2. PROSES PENGOLAHAN KOPI (Alternating Timeline)
      ══════════════════════════════════════════ */}
      <section className="cer-timeline-sec">
        <div className="cer-timeline-head">
          <div className="cer-timeline-eyebrow">
            — ALUR PERJALANAN RASA —
          </div>
          <h2 className="cer-timeline-title">
            Proses Pengolahan Kopi
          </h2>
          <p className="cer-timeline-subtitle">
            Lima babak sederhana yang dilalui setiap butir biji kopi sebelum mengalir
            lembut menghangatkan pertemuan warga di selasar kayu ulin.
          </p>
        </div>

        <div className="cer-timeline-wrap" ref={containerRef}>
          {/* Dashed curved connector lines */}
          <svg className="cer-connector-svg" aria-hidden="true">
            {svgPath ? (
              <path
                d={svgPath}
                fill="none"
                stroke="#b8ab9a"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
            ) : null}
          </svg>

          {/* 5 Tahapan Kopi */}
          {STORY_STEPS.map((step, i) => {
            const title = customTitles[i] || step.title;
            const stepNum = `0${i + 1}`;
            const isCardFirst = i % 2 === 1; // Tahap 02 & 04: Card on left, circle on right

            return (
              <div key={step.subtitle} className={getStepClass(i)}>
                {/* Lingkaran Gambar dengan Badge Nomor */}
                <div
                  className="cer-circle-col"
                  ref={(el) => {
                    circleRefs.current[i] = el;
                  }}
                  style={{ order: isCardFirst ? 2 : 1 }}
                >
                  <div className="cer-badge">{stepNum}</div>
                  <div className="cer-circle-frame">
                    <img
                      src={IMAGES[step.image]}
                      alt={title}
                      className="cer-circle-img"
                    />
                  </div>
                </div>

                {/* Kartu Informasi Putih */}
                <div className="cer-card" style={{ order: isCardFirst ? 1 : 2 }}>
                  <div className="cer-card-tag">
                    TAHAP {stepNum} — {step.subtitle}
                  </div>
                  <h3 className="cer-card-title">{title}</h3>
                  <p className="cer-card-desc">{step.description}</p>
                  <div className="cer-card-footer">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{step.footer}</span>
                  </div>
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
          <div className="cer-cta-avatar">
            <img
              src={IMAGES.g3}
              alt="Suasana warga berkumpul di meja selasar Starbud"
            />
          </div>
          <div className="cer-cta-tag">
            FALSAFAH CERITA
          </div>
          <h2 className="cer-cta-title">
            {s5}
          </h2>
          <p className="cer-cta-desc">
            {s6}
          </p>
          <div className="cer-cta-btns">
            <Link className="btn" href="/menu">
              Jelajahi Menu →
            </Link>
            <Link className="btn o" href="/galeri">
              Galeri Suasana
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
