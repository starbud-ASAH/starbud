"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { usePublicShell } from "@/components/public/PublicShellContext";
import { getMenuImageSrc, type MenuItem } from "@/lib/data";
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

type MenuSize = "Kecil" | "Besar";
type MenuTemperature = "Hangat" | "Es";

interface MenuVariants {
  sizes: MenuSize[];
  temperatures: MenuTemperature[];
}

function getMenuVariants(item: MenuItem): MenuVariants | null {
  const menuText = `${item.n} ${item.d} ${item.t}`
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLocaleLowerCase("id-ID");
  const sizes: MenuSize[] =
    /\bkecil\b/.test(menuText) && /\bbesar\b/.test(menuText)
      ? ["Kecil", "Besar"]
      : [];
  const temperatures: MenuTemperature[] =
    /\b(panas|hangat)\b/.test(menuText) && /\b(dingin|es)\b/.test(menuText)
      ? ["Hangat", "Es"]
      : [];

  return sizes.length || temperatures.length
    ? { sizes, temperatures }
    : null;
}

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
    .join(" / ");
}

function formatCategoryName(name: string): string {
  return name.startsWith("Jeruk") ? "Jeruk Segar" : name;
}

function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}

const MENU_CATEGORY_EVENT = "starbud-menu-category";
let menuCategoryCache: number | null = null;

function readMenuCategory(): number {
  if (menuCategoryCache !== null) return menuCategoryCache;
  try {
    const saved = window.sessionStorage.getItem("mc");
    const parsed = saved === null ? -1 : Number(saved);
    menuCategoryCache = Number.isFinite(parsed) ? parsed : -1;
  } catch {
    menuCategoryCache = -1;
  }
  return menuCategoryCache;
}

function subscribeMenuCategory(callback: () => void) {
  window.addEventListener(MENU_CATEGORY_EVENT, callback);
  return () => window.removeEventListener(MENU_CATEGORY_EVENT, callback);
}

function writeMenuCategory(next: number) {
  menuCategoryCache = next;
  try {
    window.sessionStorage.setItem("mc", String(next));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(MENU_CATEGORY_EVENT));
}

export default function MenuPage() {
  usePublicScrollAnimations();

  const { openBot } = usePublicShell();
  const menu = useMenuItems();
  const categories = useMenuCategories();
  const selectedCategory = useSyncExternalStore(
    subscribeMenuCategory,
    readMenuCategory,
    () => -1,
  );
  const [selectedFeaturedId, setSelectedFeaturedId] = useState<number | null>(
    null,
  );
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(
    null,
  );
  const [selectedSize, setSelectedSize] = useState<MenuSize | null>(null);
  const [selectedTemperature, setSelectedTemperature] =
    useState<MenuTemperature | null>(null);
  const variantDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = variantDialogRef.current;
    if (!dialog) return;

    if (selectedMenuItem && !dialog.open) {
      dialog.showModal();
    } else if (!selectedMenuItem && dialog.open) {
      dialog.close();
    }
  }, [selectedMenuItem]);

  const openMenuVariants = (item: MenuItem) => {
    const variants = getMenuVariants(item);
    if (!variants) return;

    setSelectedSize(variants.sizes[0] ?? null);
    setSelectedTemperature(variants.temperatures[0] ?? null);
    setSelectedMenuItem(item);
  };

  const handleCategoryChange = (catIndex: number) => {
    writeMenuCategory(catIndex);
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
  const selectedMenuVariants = selectedMenuItem
    ? getMenuVariants(selectedMenuItem)
    : null;
  const totalActiveMenu = menu.filter((item) => item.on).length;

  const moveFeatured = (direction: -1 | 1) => {
    if (topFavorites.length < 2) return;
    const nextIndex =
      (featuredIndex + direction + topFavorites.length) % topFavorites.length;
    setSelectedFeaturedId(topFavorites[nextIndex].id);
  };

  return (
    <>
      <section className="menu-featured">
        <div className="w">
          <div className="menu-section-head">
            <h2>Menu andalan</h2>
            <Link className="menu-inline-link" href="#menu-lengkap">
              Lihat semua {totalActiveMenu} menu
            </Link>
          </div>

          {featuredItem ? (
            <div className="menu-featured-grid">
              <figure className="menu-featured-photo" key={featuredItem.id}>
                <img
                  src={getMenuImageSrc(featuredItem)}
                  alt={featuredItem.n}
                />
              </figure>

              <div className="menu-featured-panel">
                <div className="menu-featured-copy">
                  <p className="menu-meta">
                    {formatCategoryName(
                      categories[featuredItem.c] ?? "Menu andalan",
                    )}
                  </p>
                  <h3>{featuredItem.n}</h3>
                  <p className="menu-featured-desc">{featuredItem.d}</p>
                  <p className="menu-featured-price">
                    {rp(featuredItem.p)}
                  </p>
                </div>

                <div className="menu-featured-controls">
                  <span className="menu-featured-count">
                    <b>{padNumber(featuredIndex + 1)}</b> /{" "}
                    {padNumber(topFavorites.length)}
                  </span>
                  <div className="menu-pager">
                    <button
                      className="menu-icon-btn"
                      type="button"
                      aria-label="Menu andalan sebelumnya"
                      onClick={() => moveFeatured(-1)}
                      disabled={topFavorites.length < 2}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M15 5l-7 7 7 7" />
                      </svg>
                    </button>
                    <button
                      className="menu-icon-btn"
                      type="button"
                      aria-label="Menu andalan berikutnya"
                      onClick={() => moveFeatured(1)}
                      disabled={topFavorites.length < 2}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>

                {topFavorites.length > 1 ? (
                  <ul className="menu-featured-list">
                    {topFavorites.map((item, index) =>
                      item.id === featuredItem.id ? null : (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedFeaturedId(item.id)}
                            aria-label={`Tampilkan ${item.n}`}
                          >
                            <span className="menu-featured-list-index">
                              {padNumber(index + 1)}
                            </span>
                            <img src={getMenuImageSrc(item)} alt="" />
                            <span className="menu-featured-list-name">
                              {item.n}
                            </span>
                            <span className="menu-featured-list-price">
                              {rp(item.p)}
                            </span>
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="menu-catalog" id="menu-lengkap">
        <div className="w">
          <div className="menu-section-head menu-catalog-head">
            <h2>Menu lengkap</h2>
            <p className="menu-catalog-description">
              Seduhan arang kayu, teh wangi kopitiam, dan camilan untuk
              menemani waktu luang.
            </p>
          </div>

          <div
            className="menu-filter"
            role="group"
            aria-label="Filter kategori menu"
          >
            <button
              type="button"
              className={`menu-filter-btn${selectedCategory < 0 ? " is-active" : ""}`}
              onClick={() => handleCategoryChange(-1)}
              aria-pressed={selectedCategory < 0}
            >
              Semua menu
            </button>
            {categories.map((category, index) => (
              <button
                key={`${category}-${index}`}
                type="button"
                className={`menu-filter-btn${selectedCategory === index ? " is-active" : ""}`}
                onClick={() => handleCategoryChange(index)}
                aria-pressed={selectedCategory === index}
              >
                {formatCategoryName(category)}
              </button>
            ))}
          </div>

          {activeItems.length === 0 ? (
            <div className="menu-empty">
              <p>Belum ada menu di kategori ini.</p>
              <button
                className="menu-btn menu-btn-primary"
                type="button"
                onClick={() => handleCategoryChange(-1)}
              >
                Tampilkan semua menu
              </button>
            </div>
          ) : null}

          {categories.map((categoryName, index) => {
            const items = activeItems.filter((item) => item.c === index);
            if (!items.length) return null;

            return (
              <section className="menu-category" key={categoryName}>
                <div className="menu-category-head">
                  <h3>{formatCategoryName(categoryName)}</h3>
                  <span>{items.length} sajian</span>
                </div>
                <div className="menu-list">
                  {items.map((item) => {
                    const metaLabel = formatMenuMeta(item.t);
                    const variants = getMenuVariants(item);
                    return (
                      <article
                        className={`menu-card${variants ? " is-selectable" : ""}`}
                        key={item.id}
                        role={variants ? "button" : undefined}
                        tabIndex={variants ? 0 : undefined}
                        aria-label={
                          variants ? `Pilih varian ${item.n}` : undefined
                        }
                        onClick={
                          variants ? () => openMenuVariants(item) : undefined
                        }
                        onKeyDown={
                          variants
                            ? (event) => {
                                if (
                                  event.key === "Enter" ||
                                  event.key === " "
                                ) {
                                  event.preventDefault();
                                  openMenuVariants(item);
                                }
                              }
                            : undefined
                        }
                      >
                        <img
                          className="menu-card-photo"
                          src={getMenuImageSrc(item)}
                          alt={item.n}
                        />
                        <div className="menu-card-body">
                          <div className="menu-card-title">
                            <h4>{item.n}</h4>
                            <strong>{rp(item.p)}</strong>
                          </div>
                          <p className="menu-card-desc">{item.d}</p>
                          <div className="menu-card-foot">
                            {metaLabel ? (
                              <span className="menu-card-meta">
                                {metaLabel}
                              </span>
                            ) : (
                              <span />
                            )}
                            {variants ? (
                              <span className="menu-card-action">
                                Pilih varian
                              </span>
                            ) : null}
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

      <section className="menu-help">
        <div className="w">
          <div className="menu-help-inner">
            <div className="menu-help-copy">
              <h2>Bingung pilih menu?</h2>
              <p>
                Ceritakan suasana hati atau selera yang kamu mau, lalu kami
                bantu pilihkan racikan yang paling pas.
              </p>
            </div>
            <button
              type="button"
              className="menu-btn menu-btn-primary"
              onClick={() => openBot(true)}
            >
              Tanya asisten menu
            </button>
          </div>
        </div>
      </section>

      <dialog
        className="menu-dialog"
        ref={variantDialogRef}
        aria-labelledby="menu-variant-title"
        onClose={() => setSelectedMenuItem(null)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setSelectedMenuItem(null);
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setSelectedMenuItem(null);
          }
        }}
      >
        {selectedMenuItem && selectedMenuVariants ? (
          <div className="menu-dialog-inner">
            <header className="menu-dialog-head">
              <div>
                <p className="menu-meta">Pilih sajian</p>
                <h2 id="menu-variant-title">{selectedMenuItem.n}</h2>
              </div>
              <button
                className="menu-icon-btn menu-dialog-close"
                type="button"
                aria-label="Tutup pilihan menu"
                onClick={() => setSelectedMenuItem(null)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className="menu-dialog-media">
              <Image
                src={getMenuImageSrc(selectedMenuItem)}
                alt=""
                width={104}
                height={104}
                unoptimized
              />
              <div className="menu-dialog-desc">
                <p className="menu-meta">Deskripsi</p>
                <p>{selectedMenuItem.d}</p>
              </div>
            </div>

            {selectedMenuVariants.sizes.length ? (
              <fieldset className="menu-choice-group">
                <legend>Ukuran</legend>
                <div className="menu-choice-row">
                  {selectedMenuVariants.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`menu-choice${selectedSize === size ? " is-selected" : ""}`}
                      aria-pressed={selectedSize === size}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {selectedMenuVariants.temperatures.length ? (
              <fieldset className="menu-choice-group">
                <legend>Penyajian</legend>
                <div className="menu-choice-row">
                  {selectedMenuVariants.temperatures.map((temperature) => (
                    <button
                      key={temperature}
                      type="button"
                      className={`menu-choice${selectedTemperature === temperature ? " is-selected" : ""}`}
                      aria-pressed={selectedTemperature === temperature}
                      onClick={() => setSelectedTemperature(temperature)}
                    >
                      {temperature}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div className="menu-dialog-summary">
              <div>
                <span>
                  {[selectedSize, selectedTemperature]
                    .filter(Boolean)
                    .join(" / ") || "Harga"}
                </span>
                <strong>{rp(selectedMenuItem.p)}</strong>
              </div>
              <p>Harga tetap sama untuk setiap pilihan.</p>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
