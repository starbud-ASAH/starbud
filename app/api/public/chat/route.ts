import { handle } from "@/lib/server/http";
import { postChatHandler } from "@/lib/server/handlers/public";

export const POST = handle((request) => postChatHandler(request));
