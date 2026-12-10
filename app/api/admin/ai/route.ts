import { handle } from "@/lib/server/http";
import {
  getAiArchiveHandler,
  postAiArchiveHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getAiArchiveHandler(request));
export const POST = handle((request) => postAiArchiveHandler(request));
