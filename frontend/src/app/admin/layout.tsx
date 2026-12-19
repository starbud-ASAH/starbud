import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminToastProvider } from "@/components/admin/toast";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Admin Starbud",
    template: "%s · Admin Starbud",
  },
  description: "Panel administrasi Warkop Starbud.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <AdminToastProvider>{children}</AdminToastProvider>;
}
