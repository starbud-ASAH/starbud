import { NewsIndexClient } from "@/components/public/NewsIndexClient";
import { getPublishedNews } from "@/lib/public-news";
import { createPublicPageMetadata } from "@/lib/public-page-meta";

export const instant = false;

export const metadata = createPublicPageMetadata("berita");

export default async function NewsIndexPage() {
  const result = await getPublishedNews();
  if (result.status === "error") {
    return <NewsIndexClient initialItems={[]} hasError />;
  }
  return <NewsIndexClient initialItems={result.items} />;
}
