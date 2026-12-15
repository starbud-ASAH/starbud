"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const HERO_SELECTOR = [
  ".home-hero-title",
  ".home-hero-lead",
  ".home-hero-description",
  ".home-hero-img",
  ".home-hero-meta-item",
  ".gallery-hero-copy",
  ".gallery-hero-wave",
  ".loc-hero",
  ".faq-intro",
  ".cer-hero-content",
  ".menu-featured .menu-section-head",
  ".menu-featured-grid",
  ".news-index-heading",
  ".news-detail > h1",
  ".news-detail-date",
  ".news-detail-image",
  ".news-detail-summary",
].join(",");

const REVEAL_SELECTOR = [
  ".home-story-grid",
  ".home-menu-head",
  ".home-promo-banner",
  ".home-news-heading",
  ".home-gallery-head",
  ".gallery-pagination",
  ".faq-contact",
  ".cer-timeline-head",
  ".cer-cta-sec",
  ".menu-catalog .menu-section-head",
  ".menu-catalog-description",
  ".menu-filter",
  ".menu-category-head",
  ".menu-help-inner",
  ".news-index-toolbar",
  ".news-index-pagination",
  ".news-detail-body",
  ".news-detail-footer",
].join(",");

const STAGGER_GROUPS = [
  { container: ".home-menu-grid", items: ".home-mc" },
  { container: ".home-gallery-bento", items: ".home-gallery-card" },
  { container: ".home-news-grid", items: ".home-news-article" },
  { container: ".faq-list", items: ".faq-item" },
  {
    container: ".loc-main-grid",
    items: ".loc-map-column, .loc-info-column",
  },
  { container: ".menu-list", items: ".menu-card" },
];

export function usePublicScrollAnimations() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    if (!main) return;

    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const heroElements = gsap.utils.toArray<HTMLElement>(
        HERO_SELECTOR,
        main,
      );
      if (heroElements.length) {
        gsap.from(heroElements, {
          y: 30,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.05,
          clearProps: "opacity,visibility,transform",
        });
      }

      gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR, main).forEach((element) => {
        gsap.from(element, {
          y: 26,
          autoAlpha: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: element,
            start: "top 86%",
            once: true,
          },
        });
      });

      STAGGER_GROUPS.forEach(({ container, items }) => {
        gsap.utils.toArray<HTMLElement>(container, main).forEach((group) => {
          const children = gsap.utils.toArray<HTMLElement>(items, group);
          if (!children.length) return;

          gsap.from(children, {
            y: 22,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            clearProps: "opacity,visibility,transform",
            scrollTrigger: {
              trigger: group,
              start: "top 86%",
              once: true,
            },
          });
        });
      });
    });

    const refreshFrame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      window.clearTimeout(refreshTimer);
      media.revert();
    };
  }, []);
}
