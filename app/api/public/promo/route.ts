import { handle } from "@/lib/server/http";
import { getPromoHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getPromoHandler());
