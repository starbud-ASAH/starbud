"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = gsap.context(() => {
      const introElements = gsap.utils.toArray<HTMLElement>(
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
        main,
      );

      if (introElements.length) {
        gsap.fromTo(
          introElements,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform",
          },
        );
      }

      const revealElements = gsap.utils.toArray<HTMLElement>(
        REVEAL_SELECTORS.join(","),
        main,
      );

      revealElements.forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      STAGGER_GROUPS.forEach(({ container: containerSelector, items }) => {
        const containers = gsap.utils.toArray<HTMLElement>(
          containerSelector,
          main,
        );

        containers.forEach((container) => {
          const children = container.querySelectorAll<HTMLElement>(items);
          if (!children.length) return;

          gsap.fromTo(
            children,
            { autoAlpha: 0, y: 14 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.48,
              stagger: 0.06,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: container,
                start: "top 90%",
                once: true,
              },
            },
          );
        });
      });
    }, main);

    const refreshFrame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const refreshAfterLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", refreshAfterLoad, { once: true });

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      window.removeEventListener("load", refreshAfterLoad);
      context.revert();
    };
  }, []);
}
