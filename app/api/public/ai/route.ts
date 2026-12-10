import { handle } from "@/lib/server/http";
import { getAiArchiveHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getAiArchiveHandler());
