"use client";

import { useEffect } from "react";

const REVEAL_SELECTORS = [
  ".home-story-grid",
  ".home-menu-sec",
  ".home-promo-banner",
  ".home-news-section",
  ".home-gallery-sec",
  ".gallery-content",
  ".faq-contact",
  ".cer-timeline-title",
  ".cer-cta-sec",
  ".loc-ledger",
];

const STAGGER_GROUPS = [
  { container: ".home-menu-grid", items: ".home-mc" },
  { container: ".home-gallery-bento", items: ".home-gallery-card" },
  { container: ".faq-list", items: ".faq-item" },
  {
    container: ".loc-main-grid",
    items: ".loc-map-column, .loc-info-column",
  },
  { container: ".loc-fac-list", items: ".loc-fac-row" },
];

export function usePublicScrollAnimations() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    if (
      !main ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-scroll-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const targets: HTMLElement[] = [];

    const reveal = (element: HTMLElement, delay = 0) => {
      element.classList.add("scroll-reveal");
      if (delay) element.style.setProperty("--scroll-reveal-delay", `${delay}ms`);
      targets.push(element);
      observer.observe(element);
    };

    main
      .querySelectorAll<HTMLElement>(
        [
          ".home-hero-title",
          ".home-hero-lead",
          ".home-hero-description",
          ".home-hero-img",
          ".home-hero-meta-item",
          ".gallery-hero-copy",
          ".loc-hero",
          ".faq-intro",
          ".cer-hero-content",
        ].join(","),
      )
      .forEach((element, index) => reveal(element, index * 60));

    main
      .querySelectorAll<HTMLElement>(REVEAL_SELECTORS.join(","))
      .forEach((element) => reveal(element));

    STAGGER_GROUPS.forEach(({ container: containerSelector, items }) => {
      main.querySelectorAll<HTMLElement>(containerSelector).forEach((container) => {
        container
          .querySelectorAll<HTMLElement>(items)
          .forEach((element, index) => reveal(element, index * 60));
      });
    });

    return () => {
      observer.disconnect();
      targets.forEach((element) => {
        element.classList.remove("scroll-reveal", "is-scroll-visible");
        element.style.removeProperty("--scroll-reveal-delay");
      });
    };
  }, []);
}
