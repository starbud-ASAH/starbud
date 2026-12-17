import type { Metadata } from "next";

const SITE_NAME = "Warkop Starbud";

export const PUBLIC_PAGE_META = {
  berita: {
    title: "Berita",
    path: "/berita",
    heroTitle: "BERITA STARBUD",
    description:
      "Ikuti kabar terbaru, peluncuran menu musiman, agenda komunitas, dan cerita hangat dari Warkop Starbud Citra Niaga.",
  },
  faq: {
    title: "FAQ",
    path: "/faq",
    heroTitle: "FAQ STARBUD",
    description:
      "Temukan jawaban seputar tradisi sangrai kayu bakar, jam operasional, lokasi kedai, fasilitas, dan racikan menu favorit Warkop Starbud.",
  },
  lokasi: {
    title: "Lokasi",
    path: "/lokasi",
    heroTitle: "LOKASI STARBUD",
    description:
      "Temukan kedai kami di kawasan Citra Niaga Samarinda, cek jam seduh harian, dan rencanakan kunjungan atau reservasi meja bersama teman.",
  },
  galeri: {
    title: "Galeri",
    path: "/galeri",
    heroTitle: "DOKUMENTASI STARBUD",
    description:
      "Lebih dari sekadar tempat menikmati kopi, Warkop Starbud menjadi ruang untuk bertemu, berbagi cerita, dan menciptakan kebersamaan dalam suasana santai.",
  },
} as const;

export type PublicPageKey = keyof typeof PUBLIC_PAGE_META;

export function createPublicPageMetadata(key: PublicPageKey): Metadata {
  const page = PUBLIC_PAGE_META[key];
  const fullTitle = `${page.title} · ${SITE_NAME}`;

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: page.path,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: page.path,
      siteName: SITE_NAME,
      title: fullTitle,
      description: page.description,
      images: [
        {
          url: "/images/logo.webp",
          alt: `Logo ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: page.description,
      images: ["/images/logo.webp"],
    },
  };
}
