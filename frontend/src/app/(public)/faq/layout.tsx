import type { ReactNode } from "react";
import { createPublicPageMetadata } from "@/lib/public-page-meta";

export const metadata = createPublicPageMetadata("faq");

export default function FaqLayout({ children }: { children: ReactNode }) {
  return children;
}
