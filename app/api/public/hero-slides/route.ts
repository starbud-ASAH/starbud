import { handle } from "@/lib/server/http";
import { getHeroSlidesHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getHeroSlidesHandler());
