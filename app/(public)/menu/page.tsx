"use client";

import { useState } from "react";
import { CATEGORIES, IMAGES } from "@/lib/data";
import { toggleFavoriteId, useFavoriteIds, useMenuItems } from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function MenuPage() {
  const menu = useMenuItems();
  const favIds = useFavoriteIds();
  const [selectedCategory, setSelectedCategory] = useState<number>(() => {
    if (typeof window === "undefined") return -1;
    const saved = window.sessionStorage.getItem("mc");
    return saved !== null ? Number(saved) : -1;
  });

  const handleCategoryChange = (catIndex: number) => {
    setSelectedCategory(catIndex);
    try {
      window.sessionStorage.setItem("mc", String(catIndex));
    } catch {
      // Ignore storage errors
    }
  };

  const activeItems = menu.filter(
    (m) => m.on && (selectedCategory < 0 || m.c === selectedCategory),
  );
  const topFavorites = menu.filter((m) => m.fav && m.on).slice(0, 4);

  return (
    <>
      <div
        className="hero"
        style={{ minHeight: 300, backgroundImage: `url(${IMAGES.g7})` }}
      >
        <div className="w">
          <div className="sm" style={{ fontSize: 9 }}>
            Daftar menu &amp; harga
          </div>
          <h1 style={{ fontSize: 48, margin: "10px 0" }}>
            Sajian Otentik,
            <br />
            Harga Mahasiswa
          </h1>
          <p style={{ maxWidth: 520, color: "#d6d3d1" }}>
            Seluruh sajian diseduh langsung di atas arang kayu bakar membara. Harga
            tertera bersih, jujur tanpa pajak tersembunyi.
          </p>
        </div>
      </div>

      <div className="w" style={{ paddingTop: 48, paddingBottom: 64 }}>
        <div style={{ textAlign: "center" }}>
          <h3 className="sm" style={{ fontSize: 13 }}>
            Paling sering dipesan
          </h3>
          <p style={{ color: "#a8a29e", fontSize: 12 }}>
            Empat racikan terfavorit yang paling sering menemani obrolan santai.
          </p>
        </div>

        {topFavorites.map((m, i) => {
          const isSaved = favIds.includes(m.id);
          const isEven = i % 2 === 1;
          return (
            <div
              key={m.id}
              className="cc menu-fav-card"
              style={{
                display: "grid",
                gridTemplateColumns: isEven ? "1fr 240px" : "240px 1fr",
                gap: 32,
                alignItems: "center",
                margin: "20px 0",
              }}
            >
              {!isEven ? (
                <img
                  src={IMAGES[m.i] ?? IMAGES.a}
                  alt={m.n}
                  style={{ borderRadius: 16 }}
                />
              ) : null}
              <div>
                <span className="tg" style={{ background: "#1f1b18", color: "#fff" }}>
                  Best Seller No. {i + 1}
                </span>
                <h3 style={{ fontSize: 24, fontWeight: 500, margin: "10px 0" }}>
                  {m.n}
                </h3>
                <p style={{ color: "#57534e", fontSize: 12 }}>{m.d}</p>
                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    gap: 16,
                    alignItems: "center",
                  }}
                >
                  <b style={{ fontSize: 20 }}>{rp(m.p)},-</b>
                  <button
                    type="button"
                    className="btn d"
                    onClick={() => toggleFavoriteId(m.id)}
                  >
                    {isSaved ? "★ Tersimpan" : "Simpan favorit"}
                  </button>
                </div>
              </div>
              {isEven ? (
                <img
                  src={IMAGES[m.i] ?? IMAGES.a}
                  alt={m.n}
                  style={{ borderRadius: 16 }}
                />
              ) : null}
            </div>
          );
        })}

        <div style={{ textAlign: "center", marginTop: 48 }}>
          <h3 className="sm" style={{ fontSize: 13 }}>
            Menu lengkap
          </h3>
          <div className="tabs">
            <span
              className={`tab ${selectedCategory < 0 ? "on" : ""}`}
              onClick={() => handleCategoryChange(-1)}
            >
              Semua Menu
            </span>
            {CATEGORIES.map((c, i) => (
              <span
                key={c}
                className={`tab ${selectedCategory === i ? "on" : ""}`}
                onClick={() => handleCategoryChange(i)}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {CATEGORIES.map((categoryName, i) => {
          const items = activeItems.filter((m) => m.c === i);
          if (!items.length) return null;
          return (
            <div key={categoryName}>
              <h3 style={{ fontSize: 18, marginTop: 28 }}>▍{categoryName}</h3>
              <div className="gc">
                {items.map((m) => {
                  const isSaved = favIds.includes(m.id);
                  return (
                    <div key={m.id} className="mi">
                      <img src={IMAGES[m.i] ?? IMAGES.a} alt={m.n} />
                      <div>
                        <h4>{m.n}</h4>
                        <p>{m.d}</p>
                        <div className="f">
                          <b>{rp(m.p)}</b>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteId(m.id)}
                            aria-label={`Simpan ${m.n} ke favorit`}
                          >
                            {isSaved ? "★" : "☆"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
