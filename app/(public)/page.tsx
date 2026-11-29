"use client";

import Link from "next/link";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { DEFAULT_SITE_SETTINGS, IMAGES } from "@/lib/data";
import { useMenuItems, useSiteSettings } from "@/lib/storage";
import { rp, waHref } from "@/lib/utils";

export default function HomePage() {
  const menu = useMenuItems();
  const settings = useSiteSettings();
  const { openBot, askBot } = usePublicShell();

  const h1 = settings.h1 ?? DEFAULT_SITE_SETTINGS.h1;
  const h2 = settings.h2 ?? DEFAULT_SITE_SETTINGS.h2;
  const h3 = settings.h3 ?? DEFAULT_SITE_SETTINGS.h3;
  const h4 = settings.h4 ?? DEFAULT_SITE_SETTINGS.h4;
  const h5 = settings.h5 ?? DEFAULT_SITE_SETTINGS.h5;
  const h6 = settings.h6 ?? DEFAULT_SITE_SETTINGS.h6;
  const h7 = settings.h7 ?? DEFAULT_SITE_SETTINGS.h7;
  const h8 = settings.h8 ?? DEFAULT_SITE_SETTINGS.h8;
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;

  const headlineLines = h2.split(/\n|<br\s*\/?>/i);
  const featured = menu.filter((m) => m.fav && m.on).slice(0, 4);

  return (
    <>
      <div className="hero" style={{ backgroundImage: `url(${IMAGES.hero})` }}>
        <div className="w">
          <div className="sm" style={{ fontSize: 9, marginBottom: 20 }}>
            {h1}
          </div>
          <h1>
            {headlineLines.map((line, idx) => (
              <span key={idx}>
                {idx > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </h1>
          <p style={{ maxWidth: 520, color: "#d6d3d1", margin: "24px 0" }}>{h3}</p>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 48,
              fontSize: 11,
            }}
          >
            <div>
              <div className="sm" style={{ fontSize: 8 }}>
                Jam seduh
              </div>
              {h4}
            </div>
            <div>
              <div className="sm" style={{ fontSize: 8 }}>
                Lokasi kedai
              </div>
              {h5}
            </div>
          </div>
        </div>
      </div>

      <div className="sec">
        <div className="w">
          <div className="two">
            <div>
              <div className="sm" style={{ color: "#6f6156" }}>
                — Filosofi &amp; proses seduh
              </div>
              <h2 style={{ margin: "12px 0 20px" }}>{h6}</h2>
              <p style={{ maxWidth: 420 }}>{h7}</p>
              <p style={{ marginTop: 20 }}>
                <Link
                  href="/cerita"
                  style={{ borderBottom: "1px solid", fontWeight: 500 }}
                >
                  {h8}
                </Link>
              </p>
            </div>
            <div>
              <img
                src={IMAGES.wajan}
                alt="Proses sangrai kopi menggunakan kayu bakar"
                style={{
                  borderRadius: 12,
                  boxShadow: "0 10px 30px #0003",
                  width: "100%",
                }}
              />
              <i style={{ fontSize: 10, color: "#6f6156" }}>
                Proses sangrai kopi menggunakan kayu bakar
              </i>
            </div>
          </div>

          <div
            style={{
              marginTop: 72,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "end",
            }}
          >
            <div>
              <div className="sm" style={{ fontSize: 9, color: "#6f6156" }}>
                Pilihan utama pelanggan
              </div>
              <h2 style={{ fontSize: 36 }}>Menu Andalan</h2>
              <p style={{ color: "#57534e" }}>
                Racikan ikonik dari arang kayu pilihan, disajikan dengan tradisi seduh
                turun-temurun.
              </p>
            </div>
            <Link className="sm" href="/menu">
              Buka seluruh menu →
            </Link>
          </div>

          <div className="g4" style={{ marginTop: 72 }}>
            {featured.map((m) => (
              <div key={m.id} className="mc">
                <img src={IMAGES[m.i] ?? IMAGES.a} alt={m.n} />
                <h3>{m.n}</h3>
                <p>{m.d}</p>
                <b>{rp(m.p)}</b>
              </div>
            ))}
          </div>

          <div className="ai">
            <div>
              <div className="sm" style={{ fontSize: 9, color: "#a8a29e" }}>
                Asisten rasa digital
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 500, margin: "6px 0" }}>
                Bingung Mau Pilih Kopi Apa Malam Ini?
              </h3>
              <p style={{ color: "#d6d3d1", maxWidth: 560, fontSize: 12 }}>
                Tanya AI Rekomendasi Starbud! Beri tahu suasana hati, tingkat kantuk,
                atau preferensi manismu, asisten kami akan mencocokkan seduhan kayu
                bakar yang paling pas.
              </p>
              <span className="chip" onClick={() => askBot("Butuh melek begadang")}>
                ⚡ BUTUH MELEK BEGADANG
              </span>
              <span className="chip" onClick={() => askBot("Santai ngobrol hangat")}>
                🌙 SANTAI NGOBROL HANGAT
              </span>
              <span className="chip" onClick={() => askBot("Kedinginan butuh hangat")}>
                🌧️ KEDINGINAN BUTUH HANGAT
              </span>
            </div>
            <button type="button" className="btn" onClick={() => openBot(true)}>
              ☕ BUKA CHATBOT AI
            </button>
          </div>

          <div
            className="home-ops-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1.3fr",
              gap: 20,
            }}
          >
            <div className="card">
              <span className="sm" style={{ color: "var(--gr)", fontSize: 9 }}>
                ● Sedang beroperasi
              </span>
              <h3 style={{ fontSize: 26, fontWeight: 500, margin: "10px 0" }}>
                Saat Ini Warkop Buka Sampai Pukul 01.00 WIB
              </h3>
              <p style={{ color: "#a8a29e", fontSize: 12 }}>
                Api arang masih menyala, air teko tembaga siap menuang seduhan
                berikutnya. Silakan datang langsung tanpa reservasi.
              </p>
              <div style={{ margin: "18px 0", fontSize: 11, color: "#a8a29e" }}>
                KAPASITAS TEMPAT DUDUK:{" "}
                <b style={{ color: "#fff" }}>TERSEDIA (BALE BAMBU &amp; KURSI KAYU)</b>
              </div>
              <a
                className="btn"
                href={waHref(phone)}
                target="_blank"
                rel="noreferrer"
              >
                WHATSAPP KEDAI
              </a>{" "}
              <Link className="btn o" href="/lokasi">
                PETA LOKASI
              </Link>
            </div>
            <div
              style={{
                borderRadius: 16,
                background: `url(${IMAGES.map}) center/cover`,
                minHeight: 280,
                display: "flex",
                alignItems: "end",
                padding: 16,
              }}
            >
              <div
                className="card"
                style={{ padding: "12px 16px", width: "100%", fontSize: 11 }}
              >
                <b>Jl. Rimba Kopi No. 12, Kawasan Budaya</b>
                <br />
                PARKIR MOTOR LUAS &amp; AMAN
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
