import { handle } from "@/lib/server/http";
import { postAiContentIdeaHandler } from "@/lib/server/handlers/admin";

export const POST = handle((request) => postAiContentIdeaHandler(request));
