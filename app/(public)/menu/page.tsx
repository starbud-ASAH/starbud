"use client";

import { useState } from "react";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { getMenuImageSrc } from "@/lib/data";
import {
  toggleFavoriteId,
  useFavoriteIds,
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function MenuPage() {
  const { openBot } = usePublicShell();
  const menu = useMenuItems();
  const categories = useMenuCategories();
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
    (item) => item.on && (selectedCategory < 0 || item.c === selectedCategory),
  );
  const topFavorites = menu.filter((item) => item.fav && item.on).slice(0, 4);

  return (
    <>
      <section className="menu-favorites-section">
        <div className="w">
          <div className="menu-section-heading">
            <h2>Paling sering dipesan</h2>
            <p>
              Empat racikan terfavorit yang paling sering menemani obrolan santai
              <br />
              kawan-kawan dari petang hingga larut malam.
            </p>
          </div>

          <div className="menu-favorites-list">
            {topFavorites.map((item, index) => {
              const isSaved = favIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`menu-feature-card ${index % 2 ? "is-reversed" : ""}`}
                >
                  <div className="menu-feature-image">
                    <img src={getMenuImageSrc(item)} alt={item.n} />
                  </div>
                  <div className="menu-feature-content">
                    <div className="menu-feature-meta">
                      <span className="menu-feature-tag">
                        Favorit pelanggan No. {index + 1}
                      </span>
                      <span className="menu-feature-category">
                        {categories[item.c] ?? "Menu"}
                      </span>
                    </div>
                    <h3>{item.n}</h3>
                    <p>{item.d}</p>
                    <div className="menu-feature-footer">
                      <strong>{rp(item.p)}</strong>
                      <button
                        type="button"
                        className="menu-save-button"
                        onClick={() => toggleFavoriteId(item.id)}
                        aria-pressed={isSaved}
                        aria-label={
                          isSaved
                            ? `Hapus ${item.n} dari favorit`
                            : `Simpan ${item.n} ke favorit`
                        }
                      >
                        {isSaved ? "★ Tersimpan" : "☆ Simpan"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="menu-catalog" id="menu-lengkap">
        <div className="w">
          <div className="menu-catalog-heading">
            <h2>Menu lengkap</h2>
            <p className="menu-catalog-description">
              Sajian otentik seduhan arang kayu membara, teh wangi kopitiam, serta
              <br />
              camilan lezat pelepas penat.
            </p>
          </div>

          <div className="tabs menu-category-tabs" aria-label="Filter kategori menu">
            <button
              type="button"
              className={`tab ${selectedCategory < 0 ? "on" : ""}`}
              onClick={() => handleCategoryChange(-1)}
              aria-pressed={selectedCategory < 0}
            >
              Semua Menu
            </button>
            {categories.map((category, index) => (
              <button
                key={`${category}-${index}`}
                type="button"
                className={`tab ${selectedCategory === index ? "on" : ""}`}
                onClick={() => handleCategoryChange(index)}
                aria-pressed={selectedCategory === index}
              >
                {category.startsWith("Jeruk") ? "Jeruk Segar" : category}
              </button>
            ))}
          </div>

          {categories.map((categoryName, index) => {
            const items = activeItems.filter((item) => item.c === index);
            if (!items.length) return null;

            return (
              <section className="menu-category" key={categoryName}>
                <div className="menu-category-heading">
                  <h3>{categoryName}</h3>
                  <span>{items.length} menu</span>
                </div>
                <div className="menu-grid">
                  {items.map((item) => {
                    const isSaved = favIds.includes(item.id);
                    return (
                      <article className="menu-item-card" key={item.id}>
                        <img
                          className="menu-item-image"
                          src={getMenuImageSrc(item)}
                          alt={item.n}
                        />
                        <div className="menu-item-content">
                          <h4>{item.n}</h4>
                          <p>{item.d}</p>
                          <div className="menu-item-footer">
                            <strong>{rp(item.p)}</strong>
                            <button
                              type="button"
                              onClick={() => toggleFavoriteId(item.id)}
                              aria-label={
                                isSaved
                                  ? `Hapus ${item.n} dari favorit`
                                  : `Simpan ${item.n} ke favorit`
                              }
                              aria-pressed={isSaved}
                            >
                              {isSaved ? "★" : "☆"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section className="menu-help-section">
        <div className="w menu-help-inner">
          <div className="menu-help-copy">
            <p className="menu-eyebrow">Rekomendasi cerdas kami</p>
            <h2>Bingung pilih menu?</h2>
            <p>
              Ceritakan suasana hati atau pilihan seleramu, kami bantu
              menemukan racikan yang pas.
            </p>
          </div>
          <button
            type="button"
            className="menu-help-link"
            onClick={() => openBot(true)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5V3" />
              <circle cx="12" cy="2.5" r="1" />
              <rect x="4" y="7" width="16" height="13" rx="4" />
              <path d="M2 12h2m16 0h2M9 12h.01M15 12h.01M9 16h6" />
            </svg>
            Tanya Asisten Kopi AI
          </button>
        </div>
      </section>
    </>
  );
}
