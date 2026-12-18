"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { usePublicShell } from "@/components/public/PublicShellContext";
import ReflectiveMenuCard from "@/components/public/ReflectiveCard/ReflectiveMenuCard";
import {
  getMenuImageSrc,
  getMenuStartingPrice,
  getMenuVariantGroups,
  type MenuItem,
} from "@/lib/data";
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

const HERO_AUTOPLAY_MS = 5000;

function formatCategoryName(name: string): string {
  return name.startsWith("Jeruk") ? "Jeruk Segar" : name;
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

  useEffect(() => {
    document.title = "Menu · Warkop Starbud";
  }, []);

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
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(
    null,
  );
  const [selectedVariantIndexes, setSelectedVariantIndexes] = useState<
    number[]
  >([]);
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

  const openMenuDetails = (item: MenuItem) => {
    setSelectedVariantIndexes(
      getMenuVariantGroups(item).map(() => 0),
    );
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
  const topFavoriteIds = topFavorites.map((item) => item.id).join(",");
  const featuredItem =
    topFavorites.find((item) => item.id === selectedFeaturedId) ??
    topFavorites[0];
  const featuredIndex = featuredItem ? topFavorites.indexOf(featuredItem) : 0;
  const selectedMenuVariants = selectedMenuItem
    ? getMenuVariantGroups(selectedMenuItem)
    : [];
  const selectedOptions = selectedMenuVariants.map(
    (group, index) => group.options[selectedVariantIndexes[index] ?? 0],
  );
  const selectedMenuPrice =
    (selectedMenuItem?.p ?? 0) +
    selectedOptions.reduce(
      (total, option) => total + (option?.priceAdjustment ?? 0),
      0,
    );
  const selectedVariantLabel = selectedMenuVariants
    .map(
      (group, index) =>
        `${group.name}: ${group.options[selectedVariantIndexes[index] ?? 0]?.name ?? ""}`,
    )
    .join(" / ");

  useEffect(() => {
    if (!topFavoriteIds || isHeroPaused || selectedMenuItem) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ids = topFavoriteIds.split(",").map(Number);
    if (ids.length < 2) return;

    const timer = window.setInterval(() => {
      setSelectedFeaturedId((currentId) => {
        const currentIndex = currentId === null ? 0 : ids.indexOf(currentId);
        const nextIndex =
          currentIndex < 0 ? 0 : (currentIndex + 1) % ids.length;
        return ids[nextIndex];
      });
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [topFavoriteIds, featuredItem?.id, isHeroPaused, selectedMenuItem]);

  const moveFeatured = (direction: -1 | 1) => {
    if (topFavorites.length < 2) return;
    const nextIndex =
      (featuredIndex + direction + topFavorites.length) % topFavorites.length;
    setSelectedFeaturedId(topFavorites[nextIndex].id);
  };

  return (
    <>
      <section className="menu-featured" aria-label="Menu andalan">
        <h1 className="menu-hero-sr">Menu andalan</h1>

        {featuredItem ? (
          <div
            className="menu-hero"
            role="region"
            aria-roledescription="carousel"
            aria-label="Slide menu andalan"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIsHeroPaused(true);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setIsHeroPaused(false);
            }}
          >
            <div className="menu-hero-track">
              {topFavorites.map((item) => {
                const isActive = item.id === featuredItem.id;
                return (
                  <div
                    key={item.id}
                    className={`menu-hero-slide${isActive ? " is-active" : ""}`}
                    aria-hidden={!isActive}
                  >
                    <img
                      src={getMenuImageSrc(item)}
                      alt={isActive ? item.n : ""}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                );
              })}
            </div>

            <div className="menu-hero-scrim" aria-hidden="true" />

            <div className="menu-hero-content">
              <div className="menu-hero-copy">
                <p className="menu-hero-kicker">
                  {formatCategoryName(
                    categories[featuredItem.c] ?? "Menu andalan",
                  )}
                </p>
                <h2 className="menu-hero-title">{featuredItem.n}</h2>
                <p className="menu-hero-desc">{featuredItem.d}</p>

                <div className="menu-hero-actions">
                  <span className="menu-hero-price">
                    {getMenuVariantGroups(featuredItem).length
                      ? "Mulai dari "
                      : ""}
                    {rp(getMenuStartingPrice(featuredItem))}
                  </span>
                  <button
                    className="menu-hero-cta"
                    type="button"
                    onClick={() => openMenuDetails(featuredItem)}
                  >
                    Lihat detail
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
              </div>

              {topFavorites.length > 1 ? (
                <div className="menu-hero-controls">
                  <div
                    className="menu-hero-dots"
                    role="group"
                    aria-label="Pilih slide menu andalan"
                  >
                    {topFavorites.map((item) => {
                      const isActive = item.id === featuredItem.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`menu-hero-dot${isActive ? " is-active" : ""}`}
                          onClick={() => setSelectedFeaturedId(item.id)}
                          aria-label={`Tampilkan ${item.n}`}
                          aria-pressed={isActive}
                        />
                      );
                    })}
                  </div>

                  <div className="menu-hero-arrows">
                    <button
                      className="menu-hero-arrow"
                      type="button"
                      aria-label="Slide menu andalan sebelumnya"
                      onClick={() => moveFeatured(-1)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M15 5l-7 7 7 7" />
                      </svg>
                    </button>
                    <button
                      className="menu-hero-arrow"
                      type="button"
                      aria-label="Slide menu andalan berikutnya"
                      onClick={() => moveFeatured(1)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      <section className="menu-catalog">
        <div className="w">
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
                    const variants = getMenuVariantGroups(item);
                    return (
                      <article
                        className="menu-card is-selectable"
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Lihat detail ${item.n}`}
                        onClick={() => openMenuDetails(item)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openMenuDetails(item);
                          }
                        }}
                      >
                        <ReflectiveMenuCard
                          className="menu-card-surface"
                          contentClassName="menu-card-content"
                          radius={14}
                          tiltStrength={7}
                        >
                          <div className="menu-card-media">
                            <img
                              className="menu-card-photo"
                              src={getMenuImageSrc(item)}
                              alt={item.n}
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                          <div className="menu-card-body">
                            <div className="menu-card-meta">
                              <span className="menu-card-badge">
                                {formatCategoryName(categoryName)}
                              </span>
                              <span className="menu-card-price">
                                {variants.length ? "Mulai " : ""}
                                {rp(getMenuStartingPrice(item))}
                              </span>
                            </div>
                            <h4>{item.n}</h4>
                            <p className="menu-card-desc">{item.d}</p>
                            <span className="menu-card-action">
                              Lihat detail
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M5 12h14M13 6l6 6-6 6" />
                              </svg>
                            </span>
                          </div>
                        </ReflectiveMenuCard>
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
        aria-labelledby="menu-detail-title"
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
        {selectedMenuItem ? (
          <div className="menu-dialog-inner">
            <header className="menu-dialog-head">
              <div>
                <p className="menu-meta">
                  {selectedMenuVariants.length ? "Pilih sajian" : "Detail menu"}
                </p>
                <h2 id="menu-detail-title">{selectedMenuItem.n}</h2>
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
              />
              <div className="menu-dialog-desc">
                <p className="menu-meta">Deskripsi</p>
                <p>{selectedMenuItem.d || "Belum ada deskripsi."}</p>
              </div>
            </div>

            {selectedMenuVariants.map((group, groupIndex) => (
              <fieldset className="menu-choice-group" key={group.name}>
                <legend>{group.name}</legend>
                <div className="menu-choice-row">
                  {group.options.map((option, optionIndex) => (
                    <button
                      key={option.name}
                      type="button"
                      className={`menu-choice${selectedVariantIndexes[groupIndex] === optionIndex ? " is-selected" : ""}`}
                      aria-pressed={
                        selectedVariantIndexes[groupIndex] === optionIndex
                      }
                      onClick={() =>
                        setSelectedVariantIndexes((current) =>
                          current.map((selectedIndex, index) =>
                            index === groupIndex ? optionIndex : selectedIndex,
                          ),
                        )
                      }
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}

            <div className="menu-dialog-summary">
              <div>
                <span>{selectedVariantLabel || "Harga"}</span>
                <strong>{rp(selectedMenuPrice)}</strong>
              </div>
              <p>
                {selectedMenuVariants.length
                  ? "Harga akhir dihitung dari harga dasar dan opsi yang dipilih."
                  : "Harga untuk satu porsi."}
              </p>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
