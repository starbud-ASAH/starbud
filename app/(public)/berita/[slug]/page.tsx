import { Suspense } from "react";
import { PublicNewsArticle } from "@/components/public/PublicNewsArticle";

async function NewsArticleForSlug({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicNewsArticle slug={slug} />;
}

export default function PublicNewsArticlePage({
  params,
}: PageProps<"/berita/[slug]">) {
  return (
    <Suspense
      fallback={
        <section className="news-detail-page">
          <div className="w">
            <p className="news-state-message" role="status">
              Memuat berita…
            </p>
          </div>
        </section>
      }
    >
      <NewsArticleForSlug params={params} />
    </Suspense>
  );
}
