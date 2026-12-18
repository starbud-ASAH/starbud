"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollSmoothTo(target: string | HTMLElement, offset = 76) {
  const element =
    typeof target === "string"
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (!element) return;

  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(element, !prefersReducedMotion(), `top ${offset}px`);
    return;
  }

  const top = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY - offset,
  );

  if (prefersReducedMotion()) {
    window.scrollTo(0, top);
    return;
  }

  window.scrollTo({ top, behavior: "smooth" });
}

export function PublicSmoothScroll() {
  const pathname = usePathname();
  const smootherRef = useRef<ScrollSmoother | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const wrapper = document.querySelector<HTMLElement>("#smooth-wrapper");
    const content = document.querySelector<HTMLElement>("#smooth-content");
    if (!wrapper || !content) return;

    const smoother = ScrollSmoother.create({
      wrapper,
      content,
      smooth: 1.15,
      smoothTouch: 0.1,
      effects: false,
      normalizeScroll: true,
      ignoreMobileResize: true,
    });
    smootherRef.current = smoother;

    const refresh = () => ScrollTrigger.refresh();
    const refreshId = window.setTimeout(refresh, 200);
    window.addEventListener("load", refresh);

    const main = document.querySelector<HTMLElement>("main");
    let refreshFrame = 0;
    const queueRefresh = () => {
      window.cancelAnimationFrame(refreshFrame);
      refreshFrame = window.requestAnimationFrame(refresh);
    };
    const observer =
      main && typeof MutationObserver !== "undefined"
        ? new MutationObserver(queueRefresh)
        : null;
    observer?.observe(main!, { childList: true, subtree: true });
    window.addEventListener("resize", queueRefresh);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", queueRefresh);
      observer?.disconnect();
      window.cancelAnimationFrame(refreshFrame);
      smoother.kill();
      smootherRef.current = null;
    };
  }, []);

  useEffect(() => {
    const smoother = smootherRef.current;
    if (smoother) {
      smoother.scrollTo(0, false);
    } else {
      window.scrollTo(0, 0);
    }

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pathname]);

  return null;
}
