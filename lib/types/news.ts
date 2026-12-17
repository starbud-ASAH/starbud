export type NewsStatus = "draft" | "published";

export interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  imageUrl: string;
  category: string;
  status: NewsStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type NewsInput = Omit<
  NewsArticle,
  "id" | "publishedAt" | "createdAt" | "updatedAt"
>;
