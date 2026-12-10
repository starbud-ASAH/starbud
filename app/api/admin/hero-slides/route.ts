import { handle } from "@/lib/server/http";
import {
  getHeroSlidesHandler,
  putHeroSlidesHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getHeroSlidesHandler(request));
export const PUT = handle((request) => putHeroSlidesHandler(request));
