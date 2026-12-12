"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { formatNewsDate } from "@/components/public/NewsCard";
import { usePublicScrollAnimations } from "@/components/public/usePublicScrollAnimations";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
import type { NewsArticle } from "@/lib/repositories/news";
import { useSiteSettings } from "@/lib/storage";

function getInstagramUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "https://instagram.com/warkopstarbud";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
}

function getPageUrl(slug: string): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/berita/${slug}`;
}

export function PublicNewsArticle({ article }: { article: NewsArticle }) {
  usePublicScrollAnimations();
  const settings = useSiteSettings();
  const instagram = settings.g6 || DEFAULT_SITE_SETTINGS.g6;
  const instagramUrl = getInstagramUrl(instagram);
  const [shareMessage, setShareMessage] = useState("");
  const shareUrl = getPageUrl(article.slug);

  useEffect(() => {
    if (!shareMessage) return;
    const timer = window.setTimeout(() => setShareMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);

  const handleShare = useCallback(async () => {
    const url = shareUrl || window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary,
          url,
        });
        setShareMessage("Berita dibagikan");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Tautan disalin");
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
      setShareMessage("Tautan disalin");
    }
  }, [article.summary, article.title, shareUrl]);

  return (
    <article className="news-detail">
      <span className="home-news-badge">{article.category}</span>
      <h1>{article.title}</h1>
      <p className="news-detail-date">{formatNewsDate(article.publishedAt)}</p>
      <Image
        className="news-detail-image"
        src={article.imageUrl}
        alt={article.title}
        width={1600}
        height={900}
        sizes="(max-width: 900px) 100vw, 900px"
        priority
      />
      <p className="news-detail-summary">{article.summary}</p>
      <div className="news-detail-body">{article.body}</div>

      <div className="news-detail-footer">
        <div className="news-detail-socials">
          <span>Sosial media Starbud</span>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram Starbud"
            title="Instagram Starbud"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="17.2"
                cy="6.8"
                r="1.1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              shareUrl,
            )}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Bagikan berita ke Facebook"
            title="Bagikan ke Facebook"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M14 8.5h2.5V5H14c-2.2 0-3.5 1.4-3.5 3.6V11H8v3.5h2.5V21H14v-6.5h2.6l.4-3.5h-3V8.9c0-.3.2-.4.4-.4Z"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </a>
          <button
            type="button"
            className="news-detail-share-btn"
            aria-label="Bagikan berita"
            title="Bagikan berita"
            onClick={() => void handleShare()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="18" cy="5" r="2.6" />
              <circle cx="6" cy="12" r="2.6" />
              <circle cx="18" cy="19" r="2.6" />
              <path d="m8.4 10.7 7.2-4.2M8.4 13.3l7.2 4.2" />
            </svg>
          </button>
          <span className="news-detail-share-status" role="status">
            {shareMessage}
          </span>
        </div>
      </div>
    </article>
  );
}
