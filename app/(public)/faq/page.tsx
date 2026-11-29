"use client";

import { useState } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { DEFAULT_SITE_SETTINGS, FAQ_ITEMS } from "@/lib/data";
import { useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

export default function FaqPage() {
  const { openBot } = usePublicShell();
  const settings = useSiteSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const phone = settings.l7 ?? DEFAULT_SITE_SETTINGS.l7;

  return (
    <>
      <div className="w" style={{ paddingTop: 48, textAlign: "center" }}>
        <div className="sm" style={{ fontSize: 9, color: "#a8a29e" }}>
          Panduan kedai &amp; arsip informasi Citra Niaga
        </div>
        <h2 style={{ fontSize: 36, margin: "10px 0" }}>
          Ada yang Ingin Kamu Tanyakan?
        </h2>
        <p style={{ color: "#a8a29e", maxWidth: 520, margin: "auto" }}>
          Segala hal yang sering ditanyakan mengenai tradisi sangrai kayu bakar, jam
          berkunjung di selasar malam Citra Niaga, hingga racikan menu kami.
        </p>
      </div>

      <div className="faq" style={{ textAlign: "left" }}>
        {FAQ_ITEMS.map(([question, answer], i) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={question}
              className={isOpen ? "o" : ""}
              onClick={() => setOpenIndex(isOpen ? null : i)}
            >
              <b>
                <i>0{i + 1}</i>
                {question}
                <s>{isOpen ? "−" : "+"}</s>
              </b>
              <p>{answer}</p>
            </div>
          );
        })}
      </div>

      <div className="w">
        <div
          className="cc"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            margin: "60px 0",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h3 style={{ fontSize: 24, fontWeight: 500 }}>
              Pertanyaan Anda belum terjawab?
            </h3>
            <p style={{ color: "#57534e", fontSize: 12, maxWidth: 420 }}>
              Ngobrol langsung dengan barista kami via WhatsApp atau gunakan Tanya Kopi
              AI di pojok kanan bawah.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              className="btn d"
              href={waHref(phone)}
              target="_blank"
              rel="noreferrer"
            >
              WHATSAPP
            </a>
            <button type="button" className="btn d" onClick={() => openBot(true)}>
              BUKA KOPI AI
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
