import { handle } from "@/lib/server/http";
import { getFavoritesHandler } from "@/lib/server/handlers/public";

export const GET = handle<{ visitorId: string }>(
  async (_request, { params }) => {
    const { visitorId } = await params;
    return getFavoritesHandler(visitorId);
  },
);
