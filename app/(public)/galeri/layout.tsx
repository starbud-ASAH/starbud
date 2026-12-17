import type { ReactNode } from "react";
import { createPublicPageMetadata } from "@/lib/public-page-meta";

export const metadata = createPublicPageMetadata("galeri");

export default function GaleriLayout({ children }: { children: ReactNode }) {
  return children;
}
