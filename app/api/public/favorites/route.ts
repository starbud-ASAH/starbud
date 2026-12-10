import { handle } from "@/lib/server/http";
import { postFavoriteHandler } from "@/lib/server/handlers/public";

export const POST = handle((request) => postFavoriteHandler(request));
