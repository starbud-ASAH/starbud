import { Suspense } from "react";
import type { ReactNode } from "react";
import { Footer } from "@/components/public/Footer";
import { Navbar } from "@/components/public/Navbar";
import { PublicShellProvider } from "@/components/public/PublicShellContext";
import { PublicSmoothScroll } from "@/components/public/PublicSmoothScroll";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShellProvider>
      <Suspense
        fallback={
          <nav className="sb-nav" aria-hidden="true">
            <div className="w nav-bar-inner" />
          </nav>
        }
      >
        <Navbar />
      </Suspense>
      <Suspense fallback={null}>
        <PublicSmoothScroll />
      </Suspense>
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main>{children}</main>
          <Footer />
        </div>
      </div>
    </PublicShellProvider>
  );
}
