import { handle } from "@/lib/server/http";
import { getNewsHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getNewsHandler());
