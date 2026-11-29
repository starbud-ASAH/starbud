import type { ReactNode } from "react";
import { Footer } from "@/components/public/Footer";
import { Navbar } from "@/components/public/Navbar";
import { PublicShellProvider } from "@/components/public/PublicShellContext";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShellProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </PublicShellProvider>
  );
}
