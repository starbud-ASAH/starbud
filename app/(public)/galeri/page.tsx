"use client";

import type { CSSProperties } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { GALLERY_ITEMS, IMAGES } from "@/lib/data";
import { useGallerySettings } from "@/lib/storage";

export default function GaleriPage() {
  const gallerySettings = useGallerySettings();
  const { openLightbox } = usePublicShell();

  const visibleItems = GALLERY_ITEMS.filter(
    (item) => gallerySettings[`o${item.index}`] !== 0,
  );

  return (
    <>
      <div
        className="hero"
        style={{
          minHeight: 300,
          background: "radial-gradient(#3a2f26,#0d0b0a)",
        }}
      >
        <div className="w">
          <span
            className="pill"
            style={{ display: "inline-flex", background: "#fff", color: "#000" }}
          >
            DOKUMENTASI VISUAL · CITRA NIAGA, SAMARINDA
          </span>
          <h1 style={{ fontSize: 48, marginTop: 20 }}>
            Sudut, Selasar, dan
            <br />
            Suasana yang Bernyawa.
          </h1>
        </div>
      </div>

      <div className="sec">
        <div className="hf">
          {visibleItems.map((g) => {
            const customTitle = gallerySettings[`t${g.index}`];
            const title =
              typeof customTitle === "string" && customTitle.trim()
                ? customTitle
                : g.title;
            const style = {
              "--r": g.rotate,
              "--a": g.aspect,
            } as CSSProperties;

            return (
              <div
                key={g.key}
                style={style}
                onClick={() => openLightbox(IMAGES[g.key])}
              >
                <img src={IMAGES[g.key]} alt={title} />
                <b>
                  NO. {String(g.index).padStart(2, "0")} — {title}
                </b>
                <span className="sm" style={{ fontSize: 8, color: "#78716c" }}>
                  {g.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
