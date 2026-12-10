import { Suspense } from "react";
import type { ReactNode } from "react";
import { Footer } from "@/components/public/Footer";
import { Navbar } from "@/components/public/Navbar";
import { PublicShellProvider } from "@/components/public/PublicShellContext";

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
      <main>{children}</main>
      <Footer />
    </PublicShellProvider>
  );
}
