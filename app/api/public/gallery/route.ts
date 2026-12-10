import { handle } from "@/lib/server/http";
import { getGalleryHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getGalleryHandler());
