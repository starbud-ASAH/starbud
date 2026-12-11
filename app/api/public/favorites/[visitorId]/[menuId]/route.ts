import { handle } from "@/lib/server/http";
import { deleteFavoriteHandler } from "@/lib/server/handlers/public";

export const DELETE = handle<{ visitorId: string; menuId: string }>(
  async (request, { params }) => {
    const { visitorId, menuId } = await params;
    return deleteFavoriteHandler(request, visitorId, menuId);
  },
);
