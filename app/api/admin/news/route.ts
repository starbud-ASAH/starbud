import { handle } from "@/lib/server/http";
import {
  getNewsHandler,
  postNewsHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getNewsHandler(request));
export const POST = handle((request) => postNewsHandler(request));
