import type { Metadata } from "next";
import { NewsIndexClient } from "@/components/public/NewsIndexClient";
import { getPublishedNews } from "@/lib/public-news";

export const instant = false;

export const metadata: Metadata = {
  title: "Berita",
  description:
    "Kabar terbaru, promo, kegiatan, dan cerita dari Warkop Starbud Citra Niaga.",
  alternates: {
    canonical: "/berita",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/berita",
    siteName: "Warkop Starbud",
    title: "Berita Warkop Starbud",
    description:
      "Kabar terbaru, promo, kegiatan, dan cerita dari Warkop Starbud Citra Niaga.",
    images: [
      {
        url: "/images/logo.webp",
        alt: "Logo Warkop Starbud",
      },
    ],
  },
};

export default async function NewsIndexPage() {
  const result = await getPublishedNews();
  if (result.status === "error") {
    return <NewsIndexClient initialItems={[]} hasError />;
  }
  return <NewsIndexClient initialItems={result.items} />;
}
