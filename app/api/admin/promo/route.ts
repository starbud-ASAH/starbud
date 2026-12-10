import { handle } from "@/lib/server/http";
import {
  getPromoHandler,
  putPromoHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getPromoHandler(request));
export const PUT = handle((request) => putPromoHandler(request));
