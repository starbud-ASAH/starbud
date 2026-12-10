import { handle } from "@/lib/server/http";
import { getMenuHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getMenuHandler());
