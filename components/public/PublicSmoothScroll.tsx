"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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

  if (prefersReducedMotion()) {
    window.scrollTo(0, top);
    return;
  }

  window.scrollTo({ top, behavior: "smooth" });
}

export function PublicSmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const refreshId = window.setTimeout(refresh, 200);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener("load", refresh);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
