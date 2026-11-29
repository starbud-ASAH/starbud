"use client";

import Link from "next/link";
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

  return (
    <>
      <div style={{ padding: "48px 0" }}>
        <div className="w two" style={{ gridTemplateColumns: ".9fr 1.1fr" }}>
          <img
            src={IMAGES.cer}
            alt="Suasana menyeduh kopi tradisional di Starbud"
            style={{
              borderRadius: 16,
              height: 520,
              width: "100%",
              objectFit: "cover",
            }}
          />
          <div>
            <div className="sm" style={{ fontSize: 9, color: "#a8a29e" }}>
              Cerita di balik selasar
            </div>
            <h2 style={{ fontSize: 40, margin: "10px 0 20px" }}>{s1}</h2>
            <p style={{ color: "#a8a29e", marginBottom: 14 }}>{s3}</p>
            <div
              className="card"
              style={{
                fontStyle: "italic",
                fontSize: 17,
                border: "1px solid #3a342f",
              }}
            >
              <div
                className="sm"
                style={{ fontSize: 8, fontStyle: "normal", color: "#a8a29e" }}
              >
                Falsafah selasar
              </div>
              “{s2}”
            </div>
          </div>
        </div>
      </div>

      <div className="sec">
        <div className="w">
          <div style={{ textAlign: "center" }}>
            <div className="sm" style={{ fontSize: 9, color: "#6f6156" }}>
              — Alur perjalanan rasa —
            </div>
            <h2 style={{ fontSize: 36, margin: "8px 0" }}>Proses Pengolahan Kopi</h2>
            <p style={{ color: "#57534e" }}>
              Lima babak sederhana yang dilalui setiap butir biji kopi sebelum mengalir
              lembut menghangatkan pertemuan warga di selasar kayu ulin.
            </p>
          </div>
          <div style={{ marginTop: 40 }}>
            {STORY_STEPS.map((step, i) => {
              const title = customTitles[i] || step.title;
              const isEven = i % 2 === 1;
              return (
                <div
                  key={step.subtitle}
                  className="stp"
                  style={isEven ? { gridTemplateColumns: "1fr 140px" } : undefined}
                >
                  {!isEven ? <img src={IMAGES[step.image]} alt={title} /> : null}
                  <div>
                    <div className="sm" style={{ fontSize: 8, color: "#6f6156" }}>
                      Tahap 0{i + 1} — {step.subtitle}
                    </div>
                    <h3 style={{ fontSize: 22, fontWeight: 500, margin: "4px 0" }}>
                      {title}
                    </h3>
                    <p style={{ fontSize: 13 }}>{step.description}</p>
                    <p
                      className="sm"
                      style={{
                        fontSize: 9,
                        marginTop: 10,
                        borderTop: "1px solid #eee",
                        paddingTop: 8,
                      }}
                    >
                      {step.footer}
                    </p>
                  </div>
                  {isEven ? <img src={IMAGES[step.image]} alt={title} /> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "72px 20px" }}>
        <h2 style={{ fontSize: 40 }}>{s5}</h2>
        <p style={{ color: "#a8a29e", maxWidth: 520, margin: "14px auto 24px" }}>
          {s6}
        </p>
        <Link className="btn" href="/menu">
          Jelajahi Menu →
        </Link>{" "}
        <Link className="btn o" href="/galeri">
          Galeri Suasana
        </Link>
      </div>
    </>
  );
}
