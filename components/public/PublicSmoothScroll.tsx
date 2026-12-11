"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export function scrollSmoothTo(target: string | HTMLElement, offset = 76) {
  const element =
    typeof target === "string"
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (!element) return;

  const top = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY - offset,
  );

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, top);
    return;
  }

  gsap.to(window, {
    scrollTo: { y: top, autoKill: true },
    duration: 0.75,
    ease: "power3.out",
    overwrite: "auto",
  });
}

export function PublicSmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 220);

    const main = document.querySelector<HTMLElement>("main");
    let observer: ResizeObserver | null = null;
    let refreshTimeout: number | null = null;

    if (main && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        if (refreshTimeout !== null) window.clearTimeout(refreshTimeout);
        refreshTimeout = window.setTimeout(() => {
          ScrollTrigger.refresh();
        }, 120);
      });
      observer.observe(main);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (refreshTimeout !== null) window.clearTimeout(refreshTimeout);
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
