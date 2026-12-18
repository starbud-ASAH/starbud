"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function HashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#/")) return;
      const target = hash.slice(1) || "/";
      router.replace(target);
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [router]);

  return null;
}
