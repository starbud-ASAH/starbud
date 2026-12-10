import Image from "next/image";
import Link from "next/link";
import type { NewsArticle } from "@/lib/repositories/news";

export function formatNewsDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  }).format(date);
}

export function NewsCard({ article }: { article: NewsArticle }) {
  const minutes = Math.max(
    1,
    Math.ceil(article.body.trim().split(/\s+/).length / 200),
  );
  const publishedLabel = formatNewsDate(article.publishedAt);

  return (
    <article className="home-news-article">
      <div className="home-news-image-frame">
        <Image
          className="home-news-image"
          src={article.imageUrl}
          alt={article.title}
          width={1600}
          height={900}
          sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 540px"
          unoptimized
        />
      </div>
      <div className="home-news-content">
        <div className="home-news-meta">
          <span className="home-news-badge">{article.category}</span>
          <div className="home-news-publication">
            {publishedLabel ? (
              <time dateTime={article.publishedAt ?? undefined}>
                {publishedLabel}
              </time>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{minutes} menit baca</span>
          </div>
        </div>
        <h2 className="home-news-article-title">{article.title}</h2>
        <p className="home-news-description">{article.summary}</p>
        <Link className="home-news-read-more" href={`/berita/${article.slug}`}>
          Baca Selengkapnya <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
