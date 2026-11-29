import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { HashRedirect } from "@/components/HashRedirect";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Warkop Starbud — Kopi Kayu Bakar Citra Niaga",
  description:
    "Warung kopi tradisional dengan aroma asap kayu pilihan dan biji kopi lokal yang disangrai dengan tangan.",
  icons: {
    icon: "/images/logo.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={hankenGrotesk.variable}>
      <body>
        <HashRedirect />
        {children}
      </body>
    </html>
  );
}
