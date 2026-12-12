import type { Metadata } from "next";
import Link from "next/link";
import { PublicNewsArticle } from "@/components/public/PublicNewsArticle";
import { getPublishedArticle } from "@/lib/server/public-news";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/berita/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedArticle(slug);

  if (result.status !== "ok") {
    return {
      title: "Berita tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const { article } = result;
  const description = article.summary.trim().slice(0, 160);
  const path = `/berita/${article.slug}`;

  return {
    title: article.title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "article",
      locale: "id_ID",
      siteName: "Warkop Starbud",
      url: path,
      title: article.title,
      description,
      section: article.category,
      publishedTime: article.publishedAt ?? undefined,
      images: [
        {
          url: article.imageUrl,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [article.imageUrl],
    },
  };
}

export default async function PublicNewsArticlePage({
  params,
}: PageProps<"/berita/[slug]">) {
  const { slug } = await params;
  const result = await getPublishedArticle(slug);

  if (result.status === "error") {
    return (
      <section className="news-detail-page">
        <div className="w">
          <div className="news-state-message" role="alert">
            <p>Berita tidak dapat dimuat saat ini. Silakan coba lagi nanti.</p>
            <Link href="/berita">Kembali ke berita</Link>
          </div>
        </div>
      </section>
    );
  }

  if (result.status === "missing") {
    return (
      <section className="news-detail-page">
        <div className="w">
          <div className="news-state-message">
            <h1>Berita tidak ditemukan</h1>
            <p>Berita ini mungkin belum dipublikasikan atau sudah dihapus.</p>
            <Link href="/berita">Kembali ke berita</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="news-detail-page">
      <div className="w">
        <PublicNewsArticle article={result.article} />
      </div>
    </section>
  );
}
