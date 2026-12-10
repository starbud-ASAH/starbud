import { handle } from "@/lib/server/http";
import {
  getGalleryHandler,
  postGalleryHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getGalleryHandler(request));
export const POST = handle((request) => postGalleryHandler(request));
