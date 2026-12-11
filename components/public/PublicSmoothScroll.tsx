"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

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

  window.scrollTo({ top, behavior: "smooth" });
}

export function PublicSmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
