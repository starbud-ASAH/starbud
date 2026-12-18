"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useCeritaScrollAnimations(pathData: string) {
  useEffect(() => {
    if (!pathData) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const deck = document.querySelector<HTMLElement>(".cer-hero-deck");
      if (deck) {
        gsap.fromTo(
          deck,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: ".cer-hero-section",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    });

    const refreshFrame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      context.revert();
    };
  }, [pathData]);
}
