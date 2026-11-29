"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { GALLERY_ITEMS, IMAGES } from "@/lib/data";
import { updateGallerySetting, useGallerySettings } from "@/lib/storage";

export default function AdminGalPage() {
  const gallery = useGallerySettings();
  const [uploadNote, setUploadNote] = useState("");

  return (
    <AdminPage title="Manajemen Galeri & Suasana Pawon">
      <div
        className="pn"
        style={{
          border: "2px dashed #d6d3d1",
          textAlign: "center",
          padding: 28,
        }}
      >
        <b>Seret foto suasana ke sini atau pilih dari perangkat</b>
        <p style={{ fontSize: 11, color: "#57534e" }}>
          JPG/PNG/HEIC dikonversi ke WebP, metadata EXIF dihapus. Maks 10 MB.
        </p>
        <input
          type="file"
          accept="image/*"
          style={{ maxWidth: 260, marginTop: 8, marginInline: "auto" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setUploadNote(`✓ ${file.name} siap diunggah (demo)`);
            }
          }}
        />
        {uploadNote ? (
          <p style={{ fontSize: 11, color: "#1f9d6e", marginTop: 8 }}>
            {uploadNote}
          </p>
        ) : null}
      </div>

      <div className="gc" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        {GALLERY_ITEMS.map((item) => {
          const i = item.index;
          const titleVal = gallery[`t${i}`];
          const displayTitle =
            typeof titleVal === "string" ? titleVal : item.title;
          const isVisible = gallery[`o${i}`] !== 0;

          return (
            <div key={item.key} className="pn" style={{ padding: 0, overflow: "hidden" }}>
              <img
                src={IMAGES[item.key]}
                alt={displayTitle}
                style={{ height: 140, width: "100%", objectFit: "cover" }}
              />
              <div style={{ padding: 12 }}>
                <b className="sm">NO. {String(i).padStart(2, "0")}</b>
                <input
                  style={{ margin: "8px 0" }}
                  value={displayTitle}
                  onChange={(e) => updateGallerySetting(`t${i}`, e.target.value)}
                />
                <span
                  className={`tg2 ${isVisible ? "on" : ""}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => updateGallerySetting(`o${i}`, isVisible ? 0 : 1)}
                />{" "}
                Tampil
              </div>
            </div>
          );
        })}
      </div>
    </AdminPage>
  );
}
