import { handle } from "@/lib/server/http";
import { getNewsBySlugHandler } from "@/lib/server/handlers/public";

export const GET = handle<{ slug: string }>(async (_request, { params }) => {
  const { slug } = await params;
  return getNewsBySlugHandler(slug);
});
