"use client";

import Link from "next/link";
import { useState } from "react";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { getMenuImageSrc } from "@/lib/data";
import {
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

const FEATURED_ORDER: Record<string, number> = {
  h: 0,
  g: 1,
  c: 2,
  d: 3,
};

function formatMenuMeta(tagString: string): string {
  return tagString
    .split("#")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\//g, " / ")
        .toUpperCase(),
    )
    .join(" · ");
}

export default function MenuPage() {
  usePublicScrollAnimations();

  const { openBot } = usePublicShell();
  const menu = useMenuItems();
  const categories = useMenuCategories();
  const [selectedCategory, setSelectedCategory] = useState<number>(() => {
    if (typeof window === "undefined") return -1;
    const saved = window.sessionStorage.getItem("mc");
    return saved !== null ? Number(saved) : -1;
  });
  const [selectedFeaturedId, setSelectedFeaturedId] = useState<number | null>(
    null,
  );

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
  const topFavorites = menu
    .filter((item) => item.on)
    .filter((item) => item.fav)
    .slice(0, 4)
    .sort((a, b) => (FEATURED_ORDER[a.i] ?? 99) - (FEATURED_ORDER[b.i] ?? 99));
  const featuredItem =
    topFavorites.find((item) => item.id === selectedFeaturedId) ??
    topFavorites[0];
  const featuredIndex = featuredItem ? topFavorites.indexOf(featuredItem) : 0;

  const moveFeatured = (direction: -1 | 1) => {
    if (topFavorites.length < 2) return;
    const nextIndex =
      (featuredIndex + direction + topFavorites.length) % topFavorites.length;
    setSelectedFeaturedId(topFavorites[nextIndex].id);
  };

  return (
    <>
      <section className="menu-favorites-section">
        <div className="w">
          <div className="menu-page-featured" id="menu-andalan">
            <div className="menu-feature-heading">
              <h2 className="home-menu-title">MENU ANDALAN</h2>
              <Link className="home-menu-all" href="#menu-lengkap">
                BUKA SELURUH MENU ({menu.filter((item) => item.on).length} VARIAN)
                {" →"}
              </Link>
            </div>

            {featuredItem ? (
              <div className="menu-feature-showcase">
                <article className="menu-feature-main">
                  <div className="menu-feature-image" key={featuredItem.id}>
                    <img
                      src={getMenuImageSrc(featuredItem)}
                      alt={featuredItem.n}
                    />
                  </div>
                  <div className="menu-feature-content">
                    <div className="menu-feature-copy">
                      <h3>{featuredItem.n}</h3>
                      <p>{featuredItem.d}</p>
                      <strong>
                        Rp{featuredItem.p.toLocaleString("id-ID")}
                      </strong>
                    </div>
                    <div className="menu-feature-controls">
                      <span>
                        {String(featuredIndex + 1).padStart(2, "0")} /{" "}
                        {String(topFavorites.length).padStart(2, "0")}
                      </span>
                      <div>
                        <button
                          type="button"
                          aria-label="Menu andalan sebelumnya"
                          onClick={() => moveFeatured(-1)}
                          disabled={topFavorites.length < 2}
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Menu andalan berikutnya"
                          onClick={() => moveFeatured(1)}
                          disabled={topFavorites.length < 2}
                        >
                          →
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
                <div
                  className="menu-feature-thumbnails"
                  role="group"
                  aria-label="Pilih menu andalan"
                >
                  {topFavorites
                    .filter((item) => item.id !== featuredItem.id)
                    .map((item) => (
                      <button
                        className="menu-feature-thumbnail"
                        type="button"
                        key={item.id}
                        onClick={() => setSelectedFeaturedId(item.id)}
                        aria-label={`Tampilkan ${item.n}`}
                      >
                        <img src={getMenuImageSrc(item)} alt="" />
                        <span>{item.n}</span>
                      </button>
                    ))}
                </div>
              </div>
            ) : null}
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
                    const metaLabel = formatMenuMeta(item.t);
                    return (
                      <article className="menu-item-card" key={item.id}>
                        <img
                          className="menu-catalog-image"
                          src={getMenuImageSrc(item)}
                          alt={item.n}
                        />
                        <div className="menu-item-content">
                          <h4>{item.n}</h4>
                          <p>{item.d}</p>
                          {metaLabel ? (
                            <div className="menu-item-meta">{metaLabel}</div>
                          ) : null}
                          <div className="menu-item-footer">
                            <strong>{rp(item.p)}</strong>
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
        <div className="w">
          <div className="menu-help-inner">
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
        </div>
      </section>
    </>
  );
}
