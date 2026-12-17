import type { ReactNode } from "react";
import { createPublicPageMetadata } from "@/lib/public-page-meta";

export const metadata = createPublicPageMetadata("lokasi");

export default function LokasiLayout({ children }: { children: ReactNode }) {
  return children;
}
